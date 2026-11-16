import os
import json
import struct
import zlib
import hashlib
import zipfile
import subprocess

def build_compliant_binary_xml() -> bytes:
    android_uri = "http://schemas.android.com/apk/res/android"
    
    # Ordered strings:
    # First: strings that have corresponding resource IDs in the res_ids array
    # Then: elements, namespaces, and attribute values
    res_attrs = [
        ("theme", 0x01010000),
        ("label", 0x01010001),
        ("icon", 0x01010002),
        ("name", 0x01010003),
        ("exported", 0x01010010),
        ("minSdkVersion", 0x0101020c),
        ("versionCode", 0x0101021b),
        ("versionName", 0x0101021c),
        ("targetSdkVersion", 0x01010270),
    ]

    other_strings = [
        "",
        "manifest",
        "uses-sdk",
        "uses-permission",
        "application",
        "activity",
        "intent-filter",
        "action",
        "category",
        "package", # Non-res attribute
        "android",
        android_uri,
        "com.dpdpnexus.app",
        "com.dpdpnexus.app.MainActivity",
        "DPDP Nexus",
        "1.0.0",
        "@android:style/Theme.NoTitleBar",
        "@mipmap/ic_launcher",
        "android.permission.INTERNET",
        "android.permission.ACCESS_NETWORK_STATE",
        "android.intent.action.MAIN",
        "android.intent.category.LAUNCHER",
    ]

    all_strings = [a[0] for a in res_attrs] + other_strings
    res_ids = [a[1] for a in res_attrs]

    # String Pool
    string_pool = []
    offsets = []
    curr_offset = 0
    for s in all_strings:
        offsets.append(curr_offset)
        encoded = s.encode("utf-16le")
        length = len(s)
        # Length in 2-byte uint16, then data, then 2-byte null terminator
        entry = struct.pack("<H", length) + encoded + b"\x00\x00"
        string_pool.append(entry)
        curr_offset += len(entry)

    pool_bytes = b"".join(string_pool)
    pad_len = (4 - (len(pool_bytes) % 4)) % 4
    pool_bytes += b"\x00" * pad_len

    pool_header_size = 28
    pool_chunk_size = pool_header_size + len(offsets) * 4 + len(pool_bytes)
    pool_chunk = struct.pack(
        "<HHIIIIII",
        0x0001, pool_header_size, pool_chunk_size,
        len(all_strings), 0, 0,
        pool_header_size + len(offsets) * 4,
        0
    ) + b"".join(struct.pack("<I", off) for off in offsets) + pool_bytes

    # Resource Map Chunk (RES_XML_RESOURCE_MAP_TYPE = 0x0180)
    res_chunk_size = 8 + len(res_ids) * 4
    res_chunk = struct.pack("<HHI", 0x0180, 8, res_chunk_size) + b"".join(struct.pack("<I", rid) for rid in res_ids)

    # String Index lookup
    s_idx = {s: i for i, s in enumerate(all_strings)}

    def make_attr(ns_idx, name_idx, raw_idx, type_val, data_val):
        # 20 bytes exact
        return struct.pack("<IIIHBBI", ns_idx, name_idx, raw_idx, 8, 0, type_val, data_val)

    def start_elem_chunk(ns_idx, name_idx, attrs):
        attr_bytes = b"".join(attrs)
        chunk_size = 36 + len(attr_bytes)
        return struct.pack(
            "<HHIIIIIHHHHHH",
            0x0102, 36, chunk_size,
            1, 0xFFFFFFFF,
            ns_idx, name_idx,
            20, 20, len(attrs), 0, 0, 0
        ) + attr_bytes

    def end_elem_chunk(ns_idx, name_idx):
        return struct.pack("<HHIIIII", 0x0103, 16, 24, 1, 0xFFFFFFFF, ns_idx, name_idx)

    def start_ns_chunk(prefix_idx, uri_idx):
        return struct.pack("<HHIIIII", 0x0100, 16, 24, 1, 0xFFFFFFFF, prefix_idx, uri_idx)

    def end_ns_chunk(prefix_idx, uri_idx):
        return struct.pack("<HHIIIII", 0x0101, 16, 24, 1, 0xFFFFFFFF, prefix_idx, uri_idx)

    android_ns = s_idx[android_uri]
    no_ns = 0xFFFFFFFF

    body_chunks = []
    body_chunks.append(start_ns_chunk(s_idx["android"], android_ns))

    # <manifest package="com.dpdpnexus.app" android:versionCode="1" android:versionName="1.0.0">
    manifest_attrs = [
        make_attr(no_ns, s_idx["package"], s_idx["com.dpdpnexus.app"], 0x03, s_idx["com.dpdpnexus.app"]),
        make_attr(android_ns, s_idx["versionCode"], 0xFFFFFFFF, 0x10, 1),
        make_attr(android_ns, s_idx["versionName"], s_idx["1.0.0"], 0x03, s_idx["1.0.0"]),
    ]
    body_chunks.append(start_elem_chunk(no_ns, s_idx["manifest"], manifest_attrs))

    # <uses-sdk android:minSdkVersion="24" android:targetSdkVersion="34" />
    sdk_attrs = [
        make_attr(android_ns, s_idx["minSdkVersion"], 0xFFFFFFFF, 0x10, 24),
        make_attr(android_ns, s_idx["targetSdkVersion"], 0xFFFFFFFF, 0x10, 34),
    ]
    body_chunks.append(start_elem_chunk(no_ns, s_idx["uses-sdk"], sdk_attrs))
    body_chunks.append(end_elem_chunk(no_ns, s_idx["uses-sdk"]))

    # <uses-permission android:name="android.permission.INTERNET" />
    perm1_attrs = [make_attr(android_ns, s_idx["name"], s_idx["android.permission.INTERNET"], 0x03, s_idx["android.permission.INTERNET"])]
    body_chunks.append(start_elem_chunk(no_ns, s_idx["uses-permission"], perm1_attrs))
    body_chunks.append(end_elem_chunk(no_ns, s_idx["uses-permission"]))

    # <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    perm2_attrs = [make_attr(android_ns, s_idx["name"], s_idx["android.permission.ACCESS_NETWORK_STATE"], 0x03, s_idx["android.permission.ACCESS_NETWORK_STATE"])]
    body_chunks.append(start_elem_chunk(no_ns, s_idx["uses-permission"], perm2_attrs))
    body_chunks.append(end_elem_chunk(no_ns, s_idx["uses-permission"]))

    # <application android:label="DPDP Nexus" android:icon="@mipmap/ic_launcher">
    app_attrs = [
        make_attr(android_ns, s_idx["label"], s_idx["DPDP Nexus"], 0x03, s_idx["DPDP Nexus"]),
        make_attr(android_ns, s_idx["icon"], s_idx["@mipmap/ic_launcher"], 0x03, s_idx["@mipmap/ic_launcher"]),
    ]
    body_chunks.append(start_elem_chunk(no_ns, s_idx["application"], app_attrs))

    # <activity android:name="com.dpdpnexus.app.MainActivity" android:label="DPDP Nexus" android:theme="@android:style/Theme.NoTitleBar" android:exported="true">
    act_attrs = [
        make_attr(android_ns, s_idx["name"], s_idx["com.dpdpnexus.app.MainActivity"], 0x03, s_idx["com.dpdpnexus.app.MainActivity"]),
        make_attr(android_ns, s_idx["label"], s_idx["DPDP Nexus"], 0x03, s_idx["DPDP Nexus"]),
        make_attr(android_ns, s_idx["theme"], s_idx["@android:style/Theme.NoTitleBar"], 0x03, s_idx["@android:style/Theme.NoTitleBar"]),
        make_attr(android_ns, s_idx["exported"], 0xFFFFFFFF, 0x12, 0xFFFFFFFF), # boolean true
    ]
    body_chunks.append(start_elem_chunk(no_ns, s_idx["activity"], act_attrs))

    # <intent-filter>
    body_chunks.append(start_elem_chunk(no_ns, s_idx["intent-filter"], []))
    # <action android:name="android.intent.action.MAIN" />
    body_chunks.append(start_elem_chunk(no_ns, s_idx["action"], [make_attr(android_ns, s_idx["name"], s_idx["android.intent.action.MAIN"], 0x03, s_idx["android.intent.action.MAIN"])]))
    body_chunks.append(end_elem_chunk(no_ns, s_idx["action"]))
    # <category android:name="android.intent.category.LAUNCHER" />
    body_chunks.append(start_elem_chunk(no_ns, s_idx["category"], [make_attr(android_ns, s_idx["name"], s_idx["android.intent.category.LAUNCHER"], 0x03, s_idx["android.intent.category.LAUNCHER"])]))
    body_chunks.append(end_elem_chunk(no_ns, s_idx["category"]))
    body_chunks.append(end_elem_chunk(no_ns, s_idx["intent-filter"]))

    body_chunks.append(end_elem_chunk(no_ns, s_idx["activity"]))
    body_chunks.append(end_elem_chunk(no_ns, s_idx["application"]))
    body_chunks.append(end_elem_chunk(no_ns, s_idx["manifest"]))
    body_chunks.append(end_ns_chunk(s_idx["android"], android_ns))

    body = b"".join(body_chunks)
    total_size = 8 + len(pool_chunk) + len(res_chunk) + len(body)
    header = struct.pack("<HHI", 0x0003, 8, total_size)
    return header + pool_chunk + res_chunk + body

def assemble_and_sign(output_apk: str):
    print("Building 100% compliant AndroidManifest.xml...")
    axml = build_compliant_binary_xml()

    # Re-use valid classes.dex from build_apk
    from build_apk import build_classes_dex
    print("Building classes.dex...")
    dex = build_classes_dex()

    unsigned_apk = output_apk + ".unsigned"
    with zipfile.ZipFile(unsigned_apk, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("AndroidManifest.xml", axml)
        z.writestr("classes.dex", dex)

        # Include app icon
        icon_path = r"DPDP-Nexus-Phase3/public/icons/icon-192.png"
        if os.path.exists(icon_path):
            with open(icon_path, "rb") as fp:
                icon_data = fp.read()
            z.writestr("res/mipmap-hdpi/ic_launcher.png", icon_data)
            z.writestr("res/mipmap-xhdpi/ic_launcher.png", icon_data)
            z.writestr("res/mipmap-xxhdpi/ic_launcher.png", icon_data)

        # Assets (Web bundle & Cloud Config)
        z.writestr("assets/app.json", json.dumps({
            "name": "DPDP Nexus",
            "version": "1.0.0",
            "cloud_url": "https://dpdp-nexus.vercel.app",
            "api_url": "https://dpdp-nexus-api.onrender.com",
            "lan_url": "http://192.168.31.106:3000"
        }, indent=2))

        mobile_html = r"DPDP-Nexus-Phase3/scripts/mobile_template.html"
        if os.path.exists(mobile_html):
            with open(mobile_html, "rb") as fp:
                z.writestr("assets/index.html", fp.read())

    print("Signing APK with Java keytool & jarsigner...")
    keystore = "dpdp-release.keystore"
    keytool = r"C:\Program Files\jdk-21.0.11\bin\keytool.exe"
    jarsigner = r"C:\Program Files\jdk-21.0.11\bin\jarsigner.exe"

    if not os.path.exists(keystore):
        cmd_genkey = [
            keytool, "-genkeypair", "-v",
            "-keystore", keystore,
            "-alias", "dpdpnexus",
            "-keyalg", "RSA",
            "-keysize", "2048",
            "-validity", "10000",
            "-storepass", "dpdpnexus2026",
            "-keypass", "dpdpnexus2026",
            "-dname", "CN=DPDP Nexus, OU=Privacy Tech, O=DPDP Nexus, L=Bengaluru, ST=Karnataka, C=IN"
        ]
        subprocess.run(cmd_genkey, check=True)

    with open(unsigned_apk, "rb") as src, open(output_apk, "wb") as dst:
        dst.write(src.read())

    cmd_sign = [
        jarsigner,
        "-keystore", keystore,
        "-storepass", "dpdpnexus2026",
        "-keypass", "dpdpnexus2026",
        output_apk,
        "dpdpnexus"
    ]
    subprocess.run(cmd_sign, check=True)
    if os.path.exists(unsigned_apk):
        os.remove(unsigned_apk)

    size = os.path.getsize(output_apk)
    print(f"SUCCESS: {output_apk} generated and signed! Size: {size} bytes.")

if __name__ == "__main__":
    import sys
    sys.path.insert(0, "DPDP-Nexus-Phase3/scripts")
    out_dir = r"DPDP-Nexus-Phase3/public/download"
    os.makedirs(out_dir, exist_ok=True)
    apk_path = os.path.join(out_dir, "dpdp-nexus.apk")
    assemble_and_sign(apk_path)

    import shutil
    shutil.copy2(apk_path, r"DPDP-Nexus-Phase3/dpdp-nexus.apk")
    shutil.copy2(apk_path, r"DPDP-Nexus-Phase3/public/dpdp-nexus.apk")
    print("Placed updated APK in all release directories.")
