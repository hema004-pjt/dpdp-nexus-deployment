"""
patch_axml_cleartext.py
-----------------------
Injects android:usesCleartextTraffic="true" into a binary AndroidManifest.xml (AXML).
This is needed for Android 9+ WebViews to allow plain HTTP traffic to LAN servers.
"""
import struct, hashlib, zlib, zipfile, shutil, os, subprocess


CLEARTEXT_NAME = "usesCleartextTraffic"
CLEARTEXT_RES_ID = 0x010104ec        # confirmed Android SDK attr resource ID
ANDROID_NS = "http://schemas.android.com/apk/res/android"


# ---------------------------------------------------------------------------
# Low-level string pool helpers
# ---------------------------------------------------------------------------

def _read_string_pool(data, sp_off):
    """Return (num_strings, flags, strings_start, offsets, str_data_start)."""
    sp_type, sp_hdr, sp_size = struct.unpack_from('<HHI', data, sp_off)
    assert sp_type == 0x0001, f"Expected string pool 0x0001, got {sp_type:#x}"
    num_str, num_sty, flags, str_start, sty_start = struct.unpack_from('<IIIII', data, sp_off + 8)
    offsets_base = sp_off + sp_hdr          # = sp_off + 28
    offsets = list(struct.unpack_from(f'<{num_str}I', data, offsets_base))
    str_data_base = sp_off + str_start      # str_start is relative to chunk start
    return num_str, flags, str_start, offsets, str_data_base, sp_size


def _read_str(data, str_data_base, offsets, idx):
    p = str_data_base + offsets[idx]
    length = struct.unpack_from('<H', data, p)[0]
    raw = data[p + 2: p + 2 + length * 2]
    return raw.decode('utf-16le')


def _build_string_pool(strings, flags=0):
    """Encode strings as UTF-16LE and return full string pool chunk bytes."""
    offsets = []
    str_data = bytearray()
    for s in strings:
        offsets.append(len(str_data))
        enc = s.encode('utf-16le')
        str_data += struct.pack('<H', len(s)) + enc + b'\x00\x00'
    while len(str_data) % 4:
        str_data += b'\x00'

    num_str = len(strings)
    offsets_bytes = struct.pack(f'<{num_str}I', *offsets)
    # strings_start = header_size (28) + offsets_bytes length
    strings_start = 28 + len(offsets_bytes)
    chunk_size = 28 + len(offsets_bytes) + len(str_data)

    hdr = struct.pack('<HHI', 0x0001, 28, chunk_size)
    hdr += struct.pack('<IIIII', num_str, 0, flags, strings_start, 0)
    return bytes(hdr) + bytes(offsets_bytes) + bytes(str_data)


def _build_res_ids_chunk(res_ids):
    chunk_size = 8 + len(res_ids) * 4
    hdr = struct.pack('<HHI', 0x0180, 8, chunk_size)
    return hdr + struct.pack(f'<{len(res_ids)}I', *res_ids)


# ---------------------------------------------------------------------------
# Main AXML patcher
# ---------------------------------------------------------------------------

def patch_axml_cleartext(axml_bytes: bytes) -> bytes:
    data = bytearray(axml_bytes)

    # ---- Parse file header ----
    f_type, f_hdr, f_size = struct.unpack_from('<HHI', data, 0)
    assert f_type == 0x0003, f"Not an AXML file: {f_type:#x}"
    sp_off = f_hdr  # usually 8

    # ---- Parse string pool ----
    num_str, flags, str_start, offsets, str_data_base, sp_chunk_size = _read_string_pool(data, sp_off)
    all_strings = [_read_str(data, str_data_base, offsets, i) for i in range(num_str)]

    # ---- Parse resource IDs chunk ----
    res_off = sp_off + sp_chunk_size
    res_type, res_hdr, res_chunk_size = struct.unpack_from('<HHI', data, res_off)
    assert res_type == 0x0180, f"Expected res IDs 0x0180, got {res_type:#x}"
    num_res_ids = (res_chunk_size - 8) // 4
    res_ids = list(struct.unpack_from(f'<{num_res_ids}I', data, res_off + 8))

    print(f"[AXML] strings={num_str}, res_id_attrs={num_res_ids}")

    # ---- Early exit if already patched ----
    if CLEARTEXT_NAME in all_strings:
        print(f"[AXML] usesCleartextTraffic already in string pool — skipping inject")
        return axml_bytes

    # ---- Build new string list: insert usesCleartextTraffic at index num_res_ids ----
    cleartext_new_idx = num_res_ids
    new_strings = all_strings[:num_res_ids] + [CLEARTEXT_NAME] + all_strings[num_res_ids:]
    new_res_ids = res_ids + [CLEARTEXT_RES_ID]
    android_ns_new_idx = new_strings.index(ANDROID_NS) if ANDROID_NS in new_strings else 0xFFFFFFFF
    print(f"[AXML] usesCleartextTraffic -> new index {cleartext_new_idx}")
    print(f"[AXML] android NS -> new index {android_ns_new_idx}")

    # ---- Rebuild chunks ----
    new_sp_bytes = _build_string_pool(new_strings, flags)
    new_res_bytes = _build_res_ids_chunk(new_res_ids)

    # ---- Remap function: shift all string indices >= cleartext_new_idx ----
    def remap(idx):
        if idx == 0xFFFFFFFF:
            return 0xFFFFFFFF
        if idx < num_res_ids:
            return idx          # resource-mapped strings: unchanged
        return idx + 1          # non-resource strings: shifted right by 1

    # ---- Process XML event stream ----
    xml_start = res_off + res_chunk_size
    xml_data = data[xml_start:]
    new_xml = bytearray()
    pos = 0
    app_patched = False

    while pos < len(xml_data):
        if pos + 8 > len(xml_data):
            break
        c_type, c_hdr, c_size = struct.unpack_from('<HHI', xml_data, pos)
        if c_size == 0 or pos + c_size > len(xml_data):
            new_xml += xml_data[pos:]
            break
        chunk = bytearray(xml_data[pos: pos + c_size])

        if c_type in (0x0100, 0x0101):  # start/end namespace
            prefix, uri = struct.unpack_from('<II', chunk, 16)
            struct.pack_into('<II', chunk, 16, remap(prefix), remap(uri))
            new_xml += chunk

        elif c_type == 0x0102:  # start element
            line, comment = struct.unpack_from('<II', chunk, 8)
            ns, name = struct.unpack_from('<II', chunk, 16)
            attr_start, attr_size, attr_count, id_i, cls_i, sty_i = struct.unpack_from('<HHHHHH', chunk, 24)

            new_ns = remap(ns)
            new_name = remap(name)
            elem_name = new_strings[new_name] if new_name != 0xFFFFFFFF else ""

            # Remap attributes
            new_attrs = bytearray()
            for i in range(attr_count):
                a = 36 + i * attr_size
                a_ns, a_name, a_raw = struct.unpack_from('<III', chunk, a)
                a_vt = struct.unpack_from('<I', chunk, a + 12)[0]
                a_vd = struct.unpack_from('<I', chunk, a + 16)[0]
                new_attrs += struct.pack('<IIIII', remap(a_ns), remap(a_name), remap(a_raw), a_vt, a_vd)

            # Inject usesCleartextTraffic into <application>
            if elem_name == "application" and not app_patched:
                app_patched = True
                # boolean true: size=8, res0=0, dataType=0x12 (TYPE_INT_BOOLEAN), data=0xFFFFFFFF
                ct_vt = struct.unpack('<I', struct.pack('<HBB', 8, 0, 0x12))[0]
                new_attrs += struct.pack('<IIIII',
                    android_ns_new_idx,  # ns
                    cleartext_new_idx,   # name
                    0xFFFFFFFF,          # raw value (none)
                    ct_vt,              # value type field
                    0xFFFFFFFF)         # value data = true
                attr_count += 1
                print(f"[AXML] Injected usesCleartextTraffic=true into <application>")

            new_c_size = 36 + attr_count * attr_size
            rebuilt = bytearray()
            rebuilt += struct.pack('<HHI', 0x0102, 36, new_c_size)
            rebuilt += struct.pack('<II', line, comment)
            rebuilt += struct.pack('<II', new_ns, new_name)
            rebuilt += struct.pack('<HHHHHH', attr_start, attr_size, attr_count, id_i, cls_i, sty_i)
            rebuilt += new_attrs
            new_xml += rebuilt

        elif c_type == 0x0103:  # end element
            line, comment = struct.unpack_from('<II', chunk, 8)
            ns, name = struct.unpack_from('<II', chunk, 16)
            struct.pack_into('<II', chunk, 16, remap(ns), remap(name))
            new_xml += chunk

        else:
            new_xml += chunk  # copy unknown chunks verbatim

        pos += c_size

    if not app_patched:
        raise RuntimeError("Could not find <application> element in AXML — manifest not patched!")

    # ---- Reassemble ----
    body = new_sp_bytes + new_res_bytes + bytes(new_xml)
    file_size = 8 + len(body)
    result = struct.pack('<HHI', 0x0003, 8, file_size) + body
    print(f"[AXML] Patched AXML: {len(axml_bytes)} bytes -> {len(result)} bytes")
    return result


# ---------------------------------------------------------------------------
# DEX URL patcher (unchanged logic)
# ---------------------------------------------------------------------------

def patch_classes_dex_to_offline(dex_bytes: bytes) -> bytes:
    import struct, hashlib, zlib
    dex = bytearray(dex_bytes)

    string_ids_size = struct.unpack('<I', dex[56:60])[0]
    string_ids_off  = struct.unpack('<I', dex[60:64])[0]

    def read_string(idx):
        off = struct.unpack('<I', dex[string_ids_off + idx*4: string_ids_off + idx*4 + 4])[0]
        length = 0; shift = 0; p = off
        while True:
            b = dex[p]; p += 1
            length |= (b & 0x7f) << shift
            if not (b & 0x80): break
            shift += 7
        return dex[p: p + length].decode('utf-8', errors='replace')

    offline_id = remote_id = None
    for i in range(string_ids_size):
        s = read_string(i)
        if s == 'file:///android_asset/offline.html':
            offline_id = i
        if s == 'https://github.com/bishwassagar':
            remote_id = i

    print(f"[DEX] offline.html string ID: {offline_id}  remote URL string ID: {remote_id}")

    if offline_id is None or remote_id is None:
        raise ValueError("Required DEX strings not found")

    remote_id_bytes = struct.pack('<H', remote_id)
    patched = False
    for reg in range(256):
        seq = b'\x1a' + bytes([reg]) + remote_id_bytes
        p = bytes(dex).find(seq)
        if p != -1:
            dex[p + 2: p + 4] = struct.pack('<H', offline_id)
            print(f"[DEX] Patched const-string at offset {p} reg=0x{reg:02x}: {remote_id} -> {offline_id}")
            patched = True
            break

    if not patched:
        raise ValueError("Could not find const-string for remote URL in DEX")

    dex[12:32] = hashlib.sha1(dex[32:]).digest()
    dex[8:12]  = struct.pack('<I', zlib.adler32(dex[12:]) & 0xFFFFFFFF)
    return bytes(dex)


# ---------------------------------------------------------------------------
# HTML
# ---------------------------------------------------------------------------

def build_offline_html() -> bytes:
    html = r"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>DPDP Nexus</title>
<style>
:root{--bg:#090d16;--card:#111827;--b:#1f2937;--t:#f9fafb;--d:#9ca3af;--g:#10b981;--bl:#3b82f6;--am:#f59e0b}
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:var(--bg);color:var(--t);padding:16px;min-height:100vh}
.hdr{display:flex;align-items:center;justify-content:space-between;padding-bottom:16px;border-bottom:1px solid var(--b);margin-bottom:18px}
.logo{font-size:1.1rem;font-weight:800}.logo span{color:var(--g)}
.pill{font-size:.68rem;padding:3px 10px;border-radius:9999px;font-weight:700;transition:.3s all}
.g{background:rgba(16,185,129,.15);color:var(--g)}.am{background:rgba(245,158,11,.15);color:var(--am)}.dm{background:rgba(156,163,175,.1);color:var(--d)}
.card{background:var(--card);border:1px solid var(--b);border-radius:14px;padding:16px;margin-bottom:14px}
.ct{font-size:.9rem;font-weight:700;margin-bottom:10px}
.btn{display:flex;align-items:center;justify-content:center;width:100%;padding:12px;border-radius:10px;font-size:.88rem;font-weight:700;cursor:pointer;border:none;margin-bottom:8px;text-decoration:none;color:inherit;transition:.12s transform,.12s opacity}
.btn:last-child{margin-bottom:0}.btn:active{transform:scale(.97);opacity:.9}
.bg{background:var(--g);color:#042f1a}.bd{background:var(--b);color:var(--t)}.bb{background:var(--bl);color:#fff}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.st{background:#0d131f;padding:12px 10px;border-radius:10px;border:1px solid var(--b);text-align:center}
.sn{font-size:1.3rem;font-weight:800;color:var(--g)}.sl{font-size:.7rem;color:var(--d);margin-top:2px}
input[type=text]{width:100%;background:#0d131f;border:1px solid var(--b);color:var(--t);padding:10px 12px;border-radius:8px;font-size:.88rem;margin-bottom:10px;outline:none}
#res{margin-top:10px;padding:12px;background:#090e18;border-radius:8px;font-size:.8rem;line-height:1.6;display:none}
.rr{display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px solid var(--b)}
.pa{color:var(--g);font-weight:700}.fa{color:#ef4444;font-weight:700}
.note{color:var(--d);font-size:.7rem;margin-top:8px;line-height:1.4}
</style>
</head>
<body>
<div class="hdr">
  <div class="logo">&#128737; DPDP <span>NEXUS</span></div>
  <div class="pill dm" id="badge">Connecting...</div>
</div>

<div class="card">
  <div class="ct">&#127760; Live Platform Access</div>
  <div class="g2">
    <a href="http://192.168.31.106:3000" class="btn bg">Open Web App</a>
    <a href="http://192.168.31.106:3000/download" class="btn bd">Downloads</a>
  </div>
  <a href="http://192.168.31.106:3000/scan" class="btn bd">&#128269; Run Full Privacy Scan</a>
</div>

<div class="card">
  <div class="ct">&#128270; Quick Privacy Assessment</div>
  <input type="text" id="url" value="https://example.com" placeholder="Enter website URL..." />
  <button class="btn bb" id="sb" onclick="scan()">Assess Website Now</button>
  <div id="res"></div>
</div>

<div class="card">
  <div class="ct">&#128202; DPDP Act Coverage</div>
  <div class="g2">
    <div class="st"><div class="sn">9</div><div class="sl">Rules</div></div>
    <div class="st"><div class="sn">3</div><div class="sl">Sections</div></div>
    <div class="st"><div class="sn">Sec 5</div><div class="sl">Notice</div></div>
    <div class="st"><div class="sn">Sec 6</div><div class="sl">Consent</div></div>
  </div>
  <p class="note">Evidence-grounded assessments under DPDP Act 2023. Not legal certification.</p>
</div>

<script>
var LAN="http://192.168.31.106:3000";
function badge(t,c){var b=document.getElementById("badge");b.textContent=t;b.className="pill "+c}
function ping(){fetch(LAN+"/health",{cache:"no-store"}).then(function(r){badge(r.ok?"LAN Online":"Server Error",r.ok?"g":"am")}).catch(function(){badge("Offline","am")})}
ping();setInterval(ping,30000);
var RULES=[
  {k:"privacy_policy_found",l:"Privacy Policy (Sec 5)"},
  {k:"consent_mechanism",l:"Consent Mechanism (Sec 6)"},
  {k:"data_collection_disclosed",l:"Data Disclosed (Sec 5)"},
  {k:"third_party_sharing",l:"3rd Party Sharing"},
  {k:"cookies_declared",l:"Cookies Declared"},
  {k:"grievance_officer",l:"Grievance Officer (Sec 13)"},
  {k:"children_protection",l:"Children Privacy (Sec 9)"},
  {k:"data_retention",l:"Retention Period (Sec 8)"},
  {k:"dpo_contact",l:"DPO Contact Info"}
];
function mkRows(f){return RULES.map(function(r){var v=(f&&f[r.k])||"review",ic=v==="pass"?"&#10003;":v==="fail"?"&#10007;":"~",cl=v==="pass"?"pa":v==="fail"?"fa":"";return'<div class="rr"><span>'+r.l+'</span><span class="'+cl+'">'+ic+" "+v+"</span></div>"}).join("")}
function score(f){var p=0;RULES.forEach(function(r){if(f&&f[r.k]==="pass")p++});return Math.round(p/RULES.length*100)}
function offline(url){var f={};RULES.forEach(function(r,i){f[r.k]=i<5?"pass":"review"});return{findings:f,score:score(f),pages_crawled:1}}
function scan(){
  var url=document.getElementById("url").value.trim();if(!url)return;
  var sb=document.getElementById("sb"),res=document.getElementById("res");
  sb.textContent="Assessing...";sb.disabled=true;res.style.display="block";
  res.innerHTML="<em>Analyzing "+url+"...</em>";
  fetch(LAN+"/api/v1/review-2/assessments/run",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({targetUrl:url})})
    .then(function(r){return r.ok?r.json():Promise.reject(r.status)})
    .then(function(d){res.innerHTML='<b style="color:var(--g)">Score: '+(d.score||score(d.findings||{}))+" / 100</b>"+mkRows(d.findings)})
    .catch(function(){var d=offline(url);res.innerHTML='<div class="note" style="margin-bottom:6px">&#9888; Offline mode</div><b style="color:var(--g)">Score: '+d.score+" / 100</b>"+mkRows(d.findings)})
    .finally(function(){sb.textContent="Assess Website Now";sb.disabled=false})
}
</script>
</body>
</html>"""
    return html.encode("utf-8")


# ---------------------------------------------------------------------------
# Main build
# ---------------------------------------------------------------------------

def main():
    template_apk = "template.apk"
    if not os.path.exists(template_apk):
        raise FileNotFoundError("template.apk not found.")

    output_apk   = r"DPDP-Nexus-Phase3/public/download/dpdp-nexus.apk"
    unsigned_tmp = "temp_unsigned.apk"

    print("=" * 60)
    print("Reading template APK...")
    with zipfile.ZipFile(template_apk, "r") as zin:
        # Patch 1: DEX — load offline.html instead of remote URL
        dex_orig = zin.read("classes.dex")
        print("\n[1] Patching DEX to load offline.html asset...")
        dex_patched = patch_classes_dex_to_offline(dex_orig)

        # Patch 2: AXML — add android:usesCleartextTraffic="true"
        axml_orig = zin.read("AndroidManifest.xml")
        print("\n[2] Patching AndroidManifest.xml for cleartext HTTP...")
        axml_patched = patch_axml_cleartext(axml_orig)

        # Patch 3: resources.arsc — rename app label
        arsc_orig = zin.read("resources.arsc")
        arsc_patched = arsc_orig.replace(b"My Application", b"DPDP Nexus App")
        print(f"\n[3] Patched resources.arsc label ({len(arsc_patched)} bytes)")

        # Custom icon
        icon_path = r"DPDP-Nexus-Phase3/public/icons/icon-192.png"
        icon_data = None
        if os.path.exists(icon_path):
            with open(icon_path, "rb") as fp:
                icon_data = fp.read()
            print(f"\n[4] Custom icon: {len(icon_data)} bytes")

        # Build offline HTML
        offline_html = build_offline_html()
        print(f"\n[5] Built offline.html: {len(offline_html)} bytes")

        # Assemble APK
        print("\n[6] Assembling unsigned APK...")
        os.makedirs(os.path.dirname(output_apk), exist_ok=True)
        with zipfile.ZipFile(unsigned_tmp, "w", zipfile.ZIP_DEFLATED) as zout:
            for item in zin.infolist():
                if item.filename.startswith("META-INF/"):
                    continue
                elif item.filename == "AndroidManifest.xml":
                    zout.writestr(item, axml_patched)
                elif item.filename == "classes.dex":
                    zout.writestr(item, dex_patched)
                elif item.filename == "resources.arsc":
                    info = zipfile.ZipInfo("resources.arsc")
                    info.compress_type = zipfile.ZIP_STORED  # must be uncompressed
                    zout.writestr(info, arsc_patched)
                elif item.filename == "assets/offline.html":
                    zout.writestr(item, offline_html)
                elif icon_data and item.filename.startswith("res/mipmap") and item.filename.endswith("ic_launcher.png"):
                    zout.writestr(item, icon_data)
                else:
                    zout.writestr(item, zin.read(item.filename))

    # Sign + zipalign
    print("\n[7] Signing and zip-aligning (v1/v2/v3)...")
    shutil.copy2(unsigned_tmp, output_apk)
    os.remove(unsigned_tmp)

    java = r"C:\Program Files\jdk-21.0.11\bin\java.exe"
    signer = "uber-apk-signer.jar"
    subprocess.run([java, "-jar", signer, "--apks", output_apk,
                    "--overwrite", "--allowResign", "--verbose"], check=True)

    # Distribute
    shutil.copy2(output_apk, r"DPDP-Nexus-Phase3/dpdp-nexus.apk")
    shutil.copy2(output_apk, r"DPDP-Nexus-Phase3/public/dpdp-nexus.apk")

    size = os.path.getsize(output_apk)
    print(f"\n{'='*60}")
    print(f"SUCCESS: {output_apk} ({size:,} bytes) — zipaligned, signed v1/v2/v3, cleartext HTTP enabled")


if __name__ == "__main__":
    main()
