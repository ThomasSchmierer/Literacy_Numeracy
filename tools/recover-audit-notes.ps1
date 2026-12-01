# Recover audit notes from this computer's browsers.
#
# Audit notes are kept in the browser's site storage. After history or site data is cleared,
# older copies can remain in the browser's storage files until the browser tidies them up.
# This script looks for them in Chrome, Edge, Brave, Vivaldi and Opera (every profile),
# reads only the audit entries for this site, and writes any notes it finds to
#   Desktop\framework-audit-recovered.json
# which can be loaded with Audit list > Import.
#
# It only reads files; it changes nothing in the browser. Close the browser first for the best result.
#
# Run:  powershell -ExecutionPolicy Bypass -File recover-audit-notes.ps1

param([string[]]$UserDataDir, [string]$OutFile)
$ErrorActionPreference = 'Stop'

$src = @'
using System; using System.IO; using System.Text; using System.Collections.Generic;
public static class AuditLdb {
  static ulong Var(byte[] b, ref int p) { ulong r = 0; int s = 0; while (true) { byte x = b[p++]; r |= (ulong)(x & 0x7f) << s; if ((x & 0x80) == 0) return r; s += 7; } }
  static byte[] Snappy(byte[] b, int off, int len) {
    int p = off, end = off + len; ulong n = Var(b, ref p); byte[] o = new byte[n]; int q = 0;
    while (p < end) {
      byte t = b[p++]; int k = t & 3;
      if (k == 0) { int l = t >> 2; if (l >= 60) { int nb = l - 59; l = 0; for (int i = 0; i < nb; i++) l |= b[p++] << (8 * i); } l += 1; Array.Copy(b, p, o, q, l); p += l; q += l; }
      else { int l, d;
        if (k == 1) { l = ((t >> 2) & 7) + 4; d = ((t >> 5) << 8) | b[p++]; }
        else if (k == 2) { l = (t >> 2) + 1; d = b[p] | (b[p + 1] << 8); p += 2; }
        else { l = (t >> 2) + 1; d = b[p] | (b[p + 1] << 8) | (b[p + 2] << 16) | (b[p + 3] << 24); p += 4; }
        for (int i = 0; i < l; i++) { o[q] = o[q - d]; q++; } }
    }
    return o;
  }
  static byte[] Block(byte[] f, ulong off, ulong size) {
    if (f[off + size] == 1) return Snappy(f, (int)off, (int)size);
    byte[] r = new byte[size]; Array.Copy(f, (long)off, r, 0, (long)size); return r;
  }
  static IEnumerable<KeyValuePair<byte[], byte[]>> Entries(byte[] blk) {
    int nr = BitConverter.ToInt32(blk, blk.Length - 4); int lim = blk.Length - 4 - 4 * nr; int p = 0; byte[] last = new byte[0];
    while (p < lim) {
      int sh = (int)Var(blk, ref p), un = (int)Var(blk, ref p), vl = (int)Var(blk, ref p);
      byte[] k = new byte[sh + un]; Array.Copy(last, k, sh); Array.Copy(blk, p, k, sh, un); p += un;
      byte[] v = new byte[vl]; Array.Copy(blk, p, v, 0, vl); p += vl; last = k;
      yield return new KeyValuePair<byte[], byte[]>(k, v);
    }
  }
  static string Val(byte[] v, int off, int len) {
    if (len <= 0) return "";
    if (v[off] == 0) return Encoding.Unicode.GetString(v, off + 1, len - 1);
    return Encoding.GetEncoding(28591).GetString(v, off + 1, len - 1);
  }
  static bool IsKey(string ks, string key) { return ks.IndexOf(key, StringComparison.Ordinal) >= 0; }
  // Sorted table files (.ldb): every stored version of the key in the file.
  public static List<string> Table(byte[] f, string key) {
    var res = new List<string>();
    int p = f.Length - 48; Var(f, ref p); Var(f, ref p); ulong io = Var(f, ref p), isz = Var(f, ref p);
    foreach (var e in Entries(Block(f, io, isz))) {
      try {
        int q = 0; ulong bo = Var(e.Value, ref q), bs = Var(e.Value, ref q);
        foreach (var d in Entries(Block(f, bo, bs))) {
          string ks = Encoding.GetEncoding(28591).GetString(d.Key);
          if (IsKey(ks, key)) res.Add(Val(d.Value, 0, d.Value.Length));
        }
      } catch { }
    }
    return res;
  }
  // Write-ahead log files (.log): key length, key, value length, value.
  public static List<string> Log(byte[] f, string key) {
    var res = new List<string>(); string s = Encoding.GetEncoding(28591).GetString(f); int i = 0;
    while ((i = s.IndexOf(key, i, StringComparison.Ordinal)) >= 0) {
      int p = i + key.Length;
      try { int vl = (int)Var(f, ref p); if (vl > 0 && p + vl <= f.Length) res.Add(Val(f, p, vl)); } catch { }
      i += key.Length;
    }
    return res;
  }
}
'@
Add-Type -TypeDefinition $src

$key = 'tgsAudit.items.v1'
$roots = @(
  "$env:LOCALAPPDATA\Google\Chrome\User Data",
  "$env:LOCALAPPDATA\Microsoft\Edge\User Data",
  "$env:LOCALAPPDATA\BraveSoftware\Brave-Browser\User Data",
  "$env:LOCALAPPDATA\Vivaldi\User Data",
  "$env:APPDATA\Opera Software"
)
if ($UserDataDir) { $roots = $UserDataDir }
$dirs = @()
foreach ($r in $roots) {
  if (-not (Test-Path $r)) { continue }
  foreach ($p in Get-ChildItem $r -Directory -ErrorAction SilentlyContinue) {
    $d = Join-Path $p.FullName 'Local Storage\leveldb'
    if (Test-Path $d) { $dirs += $d }
  }
}
if (-not $dirs) { Write-Host 'No Chrome, Edge, Brave, Vivaldi or Opera storage found on this computer.'; exit }

$found = @{}
$copies = 0
foreach ($d in $dirs) {
  $label = ($d -replace [regex]::Escape($env:LOCALAPPDATA + '\'), '' -replace [regex]::Escape($env:APPDATA + '\'), '' -replace '\\Local Storage\\leveldb$', '')
  $n0 = $found.Count
  foreach ($f in Get-ChildItem $d -File | Where-Object { $_.Name -match '\.(ldb|log)$' }) {
    try {
      $fs = [IO.File]::Open($f.FullName, 'Open', 'Read', 'ReadWrite,Delete')
      $ms = New-Object IO.MemoryStream; $fs.CopyTo($ms); $fs.Close(); $b = $ms.ToArray()
    } catch { continue }
    try {
      if ($f.Extension -eq '.ldb') { $vals = [AuditLdb]::Table($b, $key) } else { $vals = [AuditLdb]::Log($b, $key) }
    } catch { continue }
    foreach ($v in $vals) {
      $copies++
      try { $arr = $v | ConvertFrom-Json } catch { continue }
      foreach ($it in @($arr)) {
        if (-not $it -or -not $it.id -or -not $it.note) { continue }
        $stamp = if ($it.updated) { $it.updated } else { $it.created }
        $prev = $found[$it.id]
        if (-not $prev -or $stamp -gt $prev.stamp) { $found[$it.id] = @{ stamp = $stamp; item = $it } }
      }
    }
  }
  Write-Host ("{0}: {1} note(s)" -f $label, ($found.Count - $n0))
}

Write-Host ''
if ($found.Count -eq 0) {
  Write-Host "No audit notes found ($copies saved copies of the list checked). They have been removed from this computer's browser storage."
  exit
}
$items = @($found.Values | ForEach-Object { $_.item } | Sort-Object created)
$out = if ($OutFile) { $OutFile } else { Join-Path ([Environment]::GetFolderPath('Desktop')) 'framework-audit-recovered.json' }
$json = @{ exported = (Get-Date).ToUniversalTime().ToString('o'); recovered = $true; items = $items } | ConvertTo-Json -Depth 6
[IO.File]::WriteAllText($out, $json, (New-Object Text.UTF8Encoding($false)))
Write-Host ("Recovered {0} note(s). Saved to {1}" -f $items.Count, $out)
Write-Host 'Open the site, turn on Audit mode, open Audit list, choose Import and pick that file.'
