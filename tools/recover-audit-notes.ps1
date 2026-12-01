# Recover audit notes from this computer's browsers.
#
# Audit notes are kept in the browser's site storage. After history or site data is cleared,
# older copies can remain in the browser's storage files until the browser tidies them up.
# This script looks for them in Chrome, Edge, Brave, Vivaldi and Opera (every profile),
# reads only the audit entries for this site, and writes any notes it finds to
#   Desktop\framework-audit-recovered.json
# which can be loaded with Audit list > Import.
# It always writes what it did to Desktop\framework-audit-recovery-log.txt.
#
# It only reads files; it changes nothing in the browser. Close the browser first for the best result.
#
# Run:  powershell -ExecutionPolicy Bypass -File recover-audit-notes.ps1

param([string[]]$UserDataDir, [string]$OutFile, [switch]$NoPause)

$desktop = [Environment]::GetFolderPath('Desktop')
$logFile = Join-Path $desktop 'framework-audit-recovery-log.txt'
$log = New-Object System.Collections.ArrayList
function Say([string]$t) { Write-Host $t; [void]$log.Add($t) }

Say '=== Recover audit notes ==='
Say ('Started ' + (Get-Date).ToString('d MMM yyyy h:mm tt') + ' on ' + $env:COMPUTERNAME)
Say 'Looking for audit notes in this computer''s browsers. This can take a minute...'
Say ''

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
  // Sorted table files (.ldb): every stored version of the key in the file.
  public static List<string> Table(byte[] f, string key, out int siteKeys) {
    var res = new List<string>(); siteKeys = 0;
    int p = f.Length - 48; Var(f, ref p); Var(f, ref p); ulong io = Var(f, ref p), isz = Var(f, ref p);
    foreach (var e in Entries(Block(f, io, isz))) {
      try {
        int q = 0; ulong bo = Var(e.Value, ref q), bs = Var(e.Value, ref q);
        foreach (var d in Entries(Block(f, bo, bs))) {
          string ks = Encoding.GetEncoding(28591).GetString(d.Key);
          if (ks.IndexOf("tgsAudit", StringComparison.Ordinal) >= 0) siteKeys++;
          if (ks.IndexOf(key, StringComparison.Ordinal) >= 0) res.Add(Val(d.Value, 0, d.Value.Length));
        }
      } catch { }
    }
    return res;
  }
  // Write-ahead log files (.log): key length, key, value length, value.
  public static List<string> Log(byte[] f, string key, out int siteKeys) {
    var res = new List<string>(); string s = Encoding.GetEncoding(28591).GetString(f); int i = 0; siteKeys = 0;
    int j = 0; while ((j = s.IndexOf("tgsAudit", j, StringComparison.Ordinal)) >= 0) { siteKeys++; j += 8; }
    while ((i = s.IndexOf(key, i, StringComparison.Ordinal)) >= 0) {
      int p = i + key.Length;
      try { int vl = (int)Var(f, ref p); if (vl > 0 && p + vl <= f.Length) res.Add(Val(f, p, vl)); } catch { }
      i += key.Length;
    }
    return res;
  }
}
'@

try {
  Add-Type -TypeDefinition $src -ErrorAction Stop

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
  if (Test-Path "$env:APPDATA\Mozilla\Firefox\Profiles") { Say 'Firefox is installed. This tool cannot read Firefox, so notes written in Firefox are not checked.' }

  $found = @{}
  $copies = 0
  $siteSeen = 0
  if (-not $dirs) {
    Say 'No Chrome, Edge, Brave, Vivaldi or Opera storage was found on this computer.'
  }
  foreach ($d in $dirs) {
    $label = $d.Replace($env:LOCALAPPDATA + '\', '').Replace($env:APPDATA + '\', '').Replace('\Local Storage\leveldb', '').Replace('\User Data', '')
    $n0 = $found.Count; $files = 0; $locked = 0; $seen = 0; $lists = 0
    foreach ($f in Get-ChildItem $d -File | Where-Object { $_.Name -match '\.(ldb|log)$' }) {
      $files++
      try {
        $fs = [IO.File]::Open($f.FullName, 'Open', 'Read', 'ReadWrite,Delete')
        $ms = New-Object IO.MemoryStream; $fs.CopyTo($ms); $fs.Close(); $b = $ms.ToArray()
      } catch { $locked++; continue }
      $sk = 0
      try {
        if ($f.Extension -eq '.ldb') { $vals = [AuditLdb]::Table($b, $key, [ref]$sk) } else { $vals = [AuditLdb]::Log($b, $key, [ref]$sk) }
      } catch { continue }
      $seen += $sk
      foreach ($v in $vals) {
        $copies++; $lists++
        try { $arr = $v | ConvertFrom-Json } catch { continue }
        foreach ($it in @($arr)) {
          if (-not $it -or -not $it.id -or -not $it.note) { continue }
          $stamp = if ($it.updated) { $it.updated } else { $it.created }
          $prev = $found[$it.id]
          if (-not $prev -or $stamp -gt $prev.stamp) { $found[$it.id] = @{ stamp = $stamp; item = $it } }
        }
      }
    }
    $siteSeen += $seen
    $what = if ($seen -eq 0) { 'no trace of the Framework site' } elseif ($lists -eq 0) { 'the Framework site was used, but no saved list remains' } else { "$lists saved list(s) found" }
    $lk = if ($locked) { ", $locked file(s) in use (close the browser and run again)" } else { '' }
    Say ("{0}: {1} files checked, {2}{3} -> {4} note(s)" -f $label, $files, $what, $lk, ($found.Count - $n0))
  }

  Say ''
  if ($found.Count -eq 0) {
    if ($siteSeen -eq 0) {
      Say 'RESULT: No audit notes found, and no trace of the Framework site in these browsers.'
      Say 'If the notes were written in a different browser, Windows account or computer, run this there.'
    } else {
      Say "RESULT: No audit notes found. The site was used here, but the notes are no longer in the browser's files ($copies saved copies of the list checked)."
    }
  } else {
    $items = @($found.Values | ForEach-Object { $_.item } | Sort-Object created)
    $out = if ($OutFile) { $OutFile } else { Join-Path $desktop 'framework-audit-recovered.json' }
    $json = @{ exported = (Get-Date).ToUniversalTime().ToString('o'); recovered = $true; items = $items } | ConvertTo-Json -Depth 6
    [IO.File]::WriteAllText($out, $json, (New-Object Text.UTF8Encoding($false)))
    Say ("RESULT: Recovered {0} note(s). Saved to {1}" -f $items.Count, $out)
    Say 'Open the site, turn on Audit mode, open Audit list, choose Import and pick that file.'
  }
} catch {
  Say ''
  Say ('RESULT: The tool stopped with an error: ' + $_.Exception.Message)
}

try { [IO.File]::WriteAllLines($logFile, [string[]]$log, (New-Object Text.UTF8Encoding($false))); Write-Host ''; Write-Host "This report was saved to $logFile" } catch { }
if (-not $NoPause) { Write-Host ''; [void](Read-Host 'Press Enter to close') }
