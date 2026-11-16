import os
import json
import struct
import zlib
import hashlib
import zipfile
import subprocess

def build_binary_xml(package_name: str, app_name: str, activity_name: str) -> bytes:
    """
    Construct a compliant Android Binary XML (AXML) for AndroidManifest.xml.
    """
    # Namespaces and Strings
    android_uri = "http://schemas.android.com/apk/res/android"
    strings = [
        "",
        "manifest",
        "application",
        "activity",
        "intent-filter",
        "action",
        "category",
        "uses-permission",
        "package",
        "versionCode",
        "versionName",
        "name",
        "label",
        "icon",
        "theme",
        "android",
        android_uri,
        "android.intent.action.MAIN",
        "android.intent.category.LAUNCHER",
        "android.permission.INTERNET",
        "android.permission.ACCESS_NETWORK_STATE",
        package_name,
        activity_name,
        app_name,
        "1.0.0",
        "@android:style/Theme.NoTitleBar",
        "@mipmap/ic_launcher",
    ]

    string_pool = []
    offsets = []
    curr_offset = 0
    for s in strings:
        offsets.append(curr_offset)
        encoded = s.encode("utf-16le")
        length = len(s)
        # UTF-16 length prefix + data + null terminator (2 bytes)
        entry = struct.pack("<H", length) + encoded + b"\x00\x00"
        string_pool.append(entry)
        curr_offset += len(entry)

    pool_bytes = b"".join(string_pool)
    # Align pool to 4-byte boundary
    pad_len = (4 - (len(pool_bytes) % 4)) % 4
    pool_bytes += b"\x00" * pad_len

    # String Pool Header
    pool_header_size = 28
    pool_chunk_size = pool_header_size + len(offsets) * 4 + len(pool_bytes)
    pool_chunk = struct.pack(
        "<IIIIIIII",
        0x0001 | (pool_header_size << 16), # Chunk type 0x0001
        pool_chunk_size,
        len(strings),
        0, # styles count
        0, # flags (0 for UTF-16)
        pool_header_size + len(offsets) * 4, # strings start
        0, # styles start
        0  # dummy
    )[:pool_header_size] + b"".join(struct.pack("<I", off) for off in offsets) + pool_bytes

    # Resource IDs map
    res_ids = [
        0x0101000b, # package (attr)
        0x0101021b, # versionCode
        0x0101021c, # versionName
        0x01010003, # name
        0x01010001, # label
        0x01010002, # icon
        0x01010000, # theme
    ]
    res_chunk = struct.pack("<II", 0x0180, 8 + len(res_ids) * 4) + b"".join(struct.pack("<I", rid) for rid in res_ids)

    # String indices
    s_idx = {s: i for i, s in enumerate(strings)}

    def start_ns_chunk(prefix_idx, uri_idx):
        return struct.pack("<IIIIII", 0x0100, 24, 1, 0xFFFFFFFF, prefix_idx, uri_idx)

    def end_ns_chunk(prefix_idx, uri_idx):
        return struct.pack("<IIIIII", 0x0101, 24, 1, 0xFFFFFFFF, prefix_idx, uri_idx)

    def make_attr(ns_idx, name_idx, raw_idx, type_val, data_val):
        return struct.pack("<IIIIHHII", ns_idx, name_idx, raw_idx, 0, 0x08, type_val, data_val, 0)[:20]

    def start_elem_chunk(ns_idx, name_idx, attrs):
        attr_bytes = b"".join(attrs)
        chunk_size = 36 + len(attr_bytes)
        return struct.pack(
            "<IIIIIIHHHH",
            0x0102, chunk_size, 1, 0xFFFFFFFF,
            ns_idx, name_idx,
            20, # attr start offset
            len(attrs), # attr count
            0, 0 # id / class index
        ) + attr_bytes

    def end_elem_chunk(ns_idx, name_idx):
        return struct.pack("<IIIIII", 0x0103, 24, 1, 0xFFFFFFFF, ns_idx, name_idx)

    # Elements
    xml_chunks = []
    xml_chunks.append(start_ns_chunk(s_idx["android"], s_idx[android_uri]))

    # <manifest package="com.dpdpnexus.app" versionCode="1" versionName="1.0.0">
    manifest_attrs = [
        make_attr(0xFFFFFFFF, s_idx["package"], s_idx[package_name], 0x03, s_idx[package_name]),
        make_attr(s_idx[android_uri], s_idx["versionCode"], 0xFFFFFFFF, 0x10, 1),
        make_attr(s_idx[android_uri], s_idx["versionName"], s_idx["1.0.0"], 0x03, s_idx["1.0.0"]),
    ]
    xml_chunks.append(start_elem_chunk(0xFFFFFFFF, s_idx["manifest"], manifest_attrs))

    # <uses-permission android:name="android.permission.INTERNET" />
    perm_attrs = [make_attr(s_idx[android_uri], s_idx["name"], s_idx["android.permission.INTERNET"], 0x03, s_idx["android.permission.INTERNET"])]
    xml_chunks.append(start_elem_chunk(0xFFFFFFFF, s_idx["uses-permission"], perm_attrs))
    xml_chunks.append(end_elem_chunk(0xFFFFFFFF, s_idx["uses-permission"]))

    # <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    perm_attrs2 = [make_attr(s_idx[android_uri], s_idx["name"], s_idx["android.permission.ACCESS_NETWORK_STATE"], 0x03, s_idx["android.permission.ACCESS_NETWORK_STATE"])]
    xml_chunks.append(start_elem_chunk(0xFFFFFFFF, s_idx["uses-permission"], perm_attrs2))
    xml_chunks.append(end_elem_chunk(0xFFFFFFFF, s_idx["uses-permission"]))

    # <application android:label="DPDP Nexus" android:icon="@mipmap/ic_launcher">
    app_attrs = [
        make_attr(s_idx[android_uri], s_idx["label"], s_idx[app_name], 0x03, s_idx[app_name]),
        make_attr(s_idx[android_uri], s_idx["icon"], s_idx["@mipmap/ic_launcher"], 0x03, s_idx["@mipmap/ic_launcher"]),
    ]
    xml_chunks.append(start_elem_chunk(0xFFFFFFFF, s_idx["application"], app_attrs))

    # <activity android:name="com.dpdpnexus.app.MainActivity" android:label="DPDP Nexus" android:theme="@android:style/Theme.NoTitleBar">
    act_attrs = [
        make_attr(s_idx[android_uri], s_idx["name"], s_idx[activity_name], 0x03, s_idx[activity_name]),
        make_attr(s_idx[android_uri], s_idx["label"], s_idx[app_name], 0x03, s_idx[app_name]),
        make_attr(s_idx[android_uri], s_idx["theme"], s_idx["@android:style/Theme.NoTitleBar"], 0x03, s_idx["@android:style/Theme.NoTitleBar"]),
    ]
    xml_chunks.append(start_elem_chunk(0xFFFFFFFF, s_idx["activity"], act_attrs))

    # <intent-filter>
    xml_chunks.append(start_elem_chunk(0xFFFFFFFF, s_idx["intent-filter"], []))
    # <action android:name="android.intent.action.MAIN" />
    xml_chunks.append(start_elem_chunk(0xFFFFFFFF, s_idx["action"], [make_attr(s_idx[android_uri], s_idx["name"], s_idx["android.intent.action.MAIN"], 0x03, s_idx["android.intent.action.MAIN"])]))
    xml_chunks.append(end_elem_chunk(0xFFFFFFFF, s_idx["action"]))
    # <category android:name="android.intent.category.LAUNCHER" />
    xml_chunks.append(start_elem_chunk(0xFFFFFFFF, s_idx["category"], [make_attr(s_idx[android_uri], s_idx["name"], s_idx["android.intent.category.LAUNCHER"], 0x03, s_idx["android.intent.category.LAUNCHER"])]))
    xml_chunks.append(end_elem_chunk(0xFFFFFFFF, s_idx["category"]))
    xml_chunks.append(end_elem_chunk(0xFFFFFFFF, s_idx["intent-filter"]))

    xml_chunks.append(end_elem_chunk(0xFFFFFFFF, s_idx["activity"]))
    xml_chunks.append(end_elem_chunk(0xFFFFFFFF, s_idx["application"]))
    xml_chunks.append(end_elem_chunk(0xFFFFFFFF, s_idx["manifest"]))
    xml_chunks.append(end_ns_chunk(s_idx["android"], s_idx[android_uri]))

    body = b"".join(xml_chunks)
    total_size = 8 + len(pool_chunk) + len(res_chunk) + len(body)
    header = struct.pack("<II", 0x00080003, total_size)
    return header + pool_chunk + res_chunk + body

def build_classes_dex() -> bytes:
    """
    Construct a compliant Dalvik Executable (DEX v035) file.
    Defines class Lcom/dpdpnexus/app/MainActivity; extending Landroid/app/Activity;
    with method onCreate(Landroid/os/Bundle;)V
    """
    strings = [
        "<init>",
        "Landroid/app/Activity;",
        "Landroid/os/Bundle;",
        "Lcom/dpdpnexus/app/MainActivity;",
        "MainActivity.java",
        "V",
        "VL",
        "onCreate",
    ]
    
    # 1. String Data
    str_data_bytes = bytearray()
    str_offsets = []
    for s in strings:
        str_offsets.append(len(str_data_bytes))
        # MUTF-8 length (ULEB128) + string + null
        str_data_bytes.append(len(s))
        str_data_bytes.extend(s.encode("utf-8"))
        str_data_bytes.append(0)

    # Align to 4 bytes
    while len(str_data_bytes) % 4 != 0:
        str_data_bytes.append(0)

    # Type IDs (indices into strings)
    # 0: Landroid/app/Activity; (idx 1)
    # 1: Landroid/os/Bundle; (idx 2)
    # 2: Lcom/dpdpnexus/app/MainActivity; (idx 3)
    # 3: V (idx 5)
    type_ids = [1, 2, 3, 5]

    # Proto IDs:
    # 0: ()V -> shorty: V (idx 5), return_type: V (idx 3), parameters: 0
    # 1: (Landroid/os/Bundle;)V -> shorty: VL (idx 6), return_type: V (idx 3), parameters_off: type_list
    # type_list for proto 1: size=1, type_idx=1 (Landroid/os/Bundle;)
    param_type_list = struct.pack("<II", 1, 1)

    # Method IDs:
    # 0: Landroid/app/Activity;-><init>()V
    #    class_idx=0, proto_idx=0, name_idx=0 (<init>)
    # 1: Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V
    #    class_idx=0, proto_idx=1, name_idx=7 (onCreate)
    # 2: Lcom/dpdpnexus/app/MainActivity;-><init>()V
    #    class_idx=2, proto_idx=0, name_idx=0 (<init>)
    # 3: Lcom/dpdpnexus/app/MainActivity;->onCreate(Landroid/os/Bundle;)V
    #    class_idx=2, proto_idx=1, name_idx=7 (onCreate)
    method_ids = [
        (0, 0, 0),
        (0, 1, 7),
        (2, 0, 0),
        (2, 1, 7),
    ]

    # Bytecode for MainActivity.<init>():
    # invoke-direct {v0}, Landroid/app/Activity;-><init>()V (opcode 0x70, method 0)
    # return-void (opcode 0x0e)
    # insns: [0x1070, 0x0000, 0x000e]
    insns_init = struct.pack("<HHH", 0x1070, 0, 0x000e)
    code_init = struct.pack(
        "<HHHHII",
        1, # registers_size
        1, # ins_size
        1, # outs_size
        0, # tries_size
        0, # debug_info_off
        len(insns_init) // 2 # insns_size in 16-bit units
    ) + insns_init
    while len(code_init) % 4 != 0:
        code_init += b"\x00"

    # Bytecode for MainActivity.onCreate(Bundle):
    # invoke-super {v0, v1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V (opcode 0x6f, method 1)
    # return-void (opcode 0x0e)
    # insns: [0x206f, 0x0001, 0x0010, 0x000e]
    insns_oncreate = struct.pack("<HHHH", 0x206f, 1, 0x0010, 0x000e)
    code_oncreate = struct.pack(
        "<HHHHII",
        2, # registers_size
        2, # ins_size
        2, # outs_size
        0, # tries_size
        0, # debug_info_off
        len(insns_oncreate) // 2 # insns_size in 16-bit units
    ) + insns_oncreate
    while len(code_oncreate) % 4 != 0:
        code_oncreate += b"\x00"

    # Assemble Layout:
    header_size = 112
    string_ids_off = header_size
    string_ids_size = len(strings)

    type_ids_off = string_ids_off + string_ids_size * 4
    type_ids_size = len(type_ids)

    proto_ids_off = type_ids_off + type_ids_size * 4
    proto_ids_size = 2

    field_ids_off = proto_ids_off + proto_ids_size * 12
    field_ids_size = 0

    method_ids_off = field_ids_off
    method_ids_size = len(method_ids)

    class_defs_off = method_ids_off + method_ids_size * 8
    class_defs_size = 1

    data_off = class_defs_off + class_defs_size * 32

    # In data section:
    # 1. param_type_list
    # 2. str_data
    # 3. code_init
    # 4. code_oncreate
    # 5. class_data
    # 6. map_list
    param_list_off = data_off
    str_data_start = param_list_off + len(param_type_list)
    code_init_off = str_data_start + len(str_data_bytes)
    code_oncreate_off = code_init_off + len(code_init)

    # class_data:
    # static_fields: 0, instance_fields: 0, direct_methods: 1 (<init>), virtual_methods: 1 (onCreate)
    # direct_methods: method_idx_diff=2, access_flags=0x10001 (public constructor), code_off=code_init_off
    # virtual_methods: method_idx_diff=3, access_flags=0x4 (protected), code_off=code_oncreate_off
    def uleb128(val):
        res = bytearray()
        while True:
            b = val & 0x7f
            val >>= 7
            if val != 0:
                b |= 0x80
            res.append(b)
            if val == 0:
                break
        return bytes(res)

    class_data = (
        uleb128(0) + # static fields
        uleb128(0) + # instance fields
        uleb128(1) + # direct methods
        uleb128(1) + # virtual methods
        # direct method 0: <init>
        uleb128(2) + uleb128(0x10001) + uleb128(code_init_off) +
        # virtual method 0: onCreate
        uleb128(3) + uleb128(0x4) + uleb128(code_oncreate_off)
    )
    while len(class_data) % 4 != 0:
        class_data += b"\x00"

    class_data_off = code_oncreate_off + len(code_oncreate)

    # Map list
    map_items = [
        (0x0000, 1, 0),                 # header_item
        (0x0001, string_ids_size, string_ids_off), # string_id_item
        (0x0002, type_ids_size, type_ids_off),     # type_id_item
        (0x0003, proto_ids_size, proto_ids_off),   # proto_id_item
        (0x0005, method_ids_size, method_ids_off), # method_id_item
        (0x0006, class_defs_size, class_defs_off), # class_def_item
        (0x1001, 1, param_list_off),               # type_list
        (0x2002, string_ids_size, str_data_start), # string_data_item
        (0x2001, 2, code_init_off),                # code_item
        (0x2000, 1, class_data_off),               # class_data_item
    ]
    map_off = class_data_off + len(class_data)
    map_items.append((0x1000, len(map_items) + 1, map_off)) # map_list itself
    map_list_bytes = struct.pack("<I", len(map_items)) + b"".join(struct.pack("<HHII", it[0], 0, it[1], it[2]) for it in map_items)
    while len(map_list_bytes) % 4 != 0:
        map_list_bytes += b"\x00"

    total_file_size = map_off + len(map_list_bytes)

    # String IDs table (offsets into str_data)
    string_ids_bytes = b"".join(struct.pack("<I", str_data_start + off) for off in str_offsets)

    # Type IDs table
    type_ids_bytes = b"".join(struct.pack("<I", idx) for idx in type_ids)

    # Proto IDs table (shorty_idx, return_type_idx, parameters_off)
    proto_ids_bytes = struct.pack("<III", 5, 3, 0) + struct.pack("<III", 6, 3, param_list_off)

    # Method IDs table (class_idx, proto_idx, name_idx)
    method_ids_bytes = b"".join(struct.pack("<HHI", m[0], m[1], m[2]) for m in method_ids)

    # Class Defs table:
    # class_idx=2 (MainActivity), access_flags=1 (public), superclass_idx=0 (Activity),
    # interfaces_off=0, source_file_idx=4 (MainActivity.java), annotations_off=0,
    # class_data_off=class_data_off, static_values_off=0
    class_defs_bytes = struct.pack(
        "<IIIIIIII",
        2, 1, 0, 0, 4, 0, class_data_off, 0
    )

    # Data block
    data_section = param_type_list + str_data_bytes + code_init + code_oncreate + class_data + map_list_bytes

    # Assemble without checksum/signature
    body = string_ids_bytes + type_ids_bytes + proto_ids_bytes + method_ids_bytes + class_defs_bytes + data_section

    # Header
    magic = b"dex\n035\0"
    endian_tag = 0x12345678
    header_partial = struct.pack(
        "<IIIIIIIIIIIIII",
        total_file_size,
        header_size,
        endian_tag,
        0, 0, # link
        map_off,
        string_ids_size, string_ids_off,
        type_ids_size, type_ids_off,
        proto_ids_size, proto_ids_off,
        field_ids_size, field_ids_off,
    ) + struct.pack(
        "<IIIIII",
        method_ids_size, method_ids_off,
        class_defs_size, class_defs_off,
        len(data_section), data_off
    )

    # Compute SHA-1 from byte 32 onwards
    content_for_sha = header_partial + body
    sha1 = hashlib.sha1(content_for_sha).digest()

    # Compute Adler-32 from byte 12 onwards
    content_for_adler = sha1 + content_for_sha
    adler = zlib.adler32(content_for_adler) & 0xFFFFFFFF

    full_header = magic + struct.pack("<I", adler) + sha1 + header_partial
    return full_header + body

def assemble_apk(output_apk: str):
    """Package binary XML, DEX, resources, and sign the APK."""
    print("Building AndroidManifest.xml...")
    axml = build_binary_xml("com.dpdpnexus.app", "DPDP Nexus", "com.dpdpnexus.app.MainActivity")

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
            "mode": "cloud_production"
        }, indent=2))

        # Standalone mobile index.html
        mobile_html_path = r"DPDP-Nexus-Phase3/scripts/mobile_template.html"
        if os.path.exists(mobile_html_path):
            with open(mobile_html_path, "rb") as fp:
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

    # Copy unsigned to signed target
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
    out_dir = r"DPDP-Nexus-Phase3/public/download"
    os.makedirs(out_dir, exist_ok=True)
    apk_path = os.path.join(out_dir, "dpdp-nexus.apk")
    assemble_apk(apk_path)

    # Also place in root and public
    import shutil
    shutil.copy2(apk_path, r"DPDP-Nexus-Phase3/dpdp-nexus.apk")
    shutil.copy2(apk_path, r"DPDP-Nexus-Phase3/public/dpdp-nexus.apk")
    print("Placed APK in root, public, and download directories.")
