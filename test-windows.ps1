# Run in a fresh 64-bit PowerShell process with Keyman Desktop 18 installed.
$ErrorActionPreference = 'Stop'
$engine = Join-Path ${env:CommonProgramFiles(x86)} 'Keyman\Keyman Engine\keyman64.dll'
if (-not (Test-Path -LiteralPath $engine)) {throw "Missing Keyman Desktop engine at $engine"}
$declarations = @'
using System;
using System.Runtime.InteropServices;
using System.Text;
public static class HermesCore {
  const string Dll = @"ENGINE_PATH";
  [DllImport(Dll, CharSet=CharSet.Unicode, ExactSpelling=true)]
  public static extern uint km_core_keyboard_load_from_blob(string name, byte[] data, UIntPtr size, out IntPtr keyboard);
  [DllImport(Dll)] public static extern void km_core_keyboard_dispose(IntPtr keyboard);
  [DllImport(Dll)] public static extern uint km_core_state_create(IntPtr keyboard, byte[] options, out IntPtr state);
  [DllImport(Dll)] public static extern void km_core_state_dispose(IntPtr state);
  [DllImport(Dll, CharSet=CharSet.Unicode, ExactSpelling=true)]
  public static extern int km_core_state_context_set_if_needed(IntPtr state, string context);
  [DllImport(Dll)] public static extern uint km_core_process_event(IntPtr state, ushort key, ushort mods, byte down, ushort flags);
  [DllImport(Dll)] static extern IntPtr km_core_state_get_actions(IntPtr state);
  public static string Apply(IntPtr state, string text, ushort key, ushort mods) {
    if(km_core_state_context_set_if_needed(state,text)>2) throw new Exception("Context rejected");
    if(km_core_process_event(state,key,mods,1,0)!=0) throw new Exception("Key event failed");
    IntPtr a=km_core_state_get_actions(state);
    int delete=Marshal.ReadInt32(a);
    IntPtr chars=Marshal.ReadIntPtr(a,8);
    var result=new StringBuilder(text.Substring(0,text.Length-delete));
    if(chars!=IntPtr.Zero) for(int i=0;;i+=4) {
      int scalar=Marshal.ReadInt32(chars,i);
      if(scalar==0) break;
      result.Append(char.ConvertFromUtf32(scalar));
    }
    return result.ToString();
  }
}
'@
Add-Type ($declarations.Replace('ENGINE_PATH',$engine))
$binary = [IO.File]::ReadAllBytes((Join-Path $PSScriptRoot 'hermes_polytonic.kmx'))
$keyboard = [IntPtr]::Zero
if ([HermesCore]::km_core_keyboard_load_from_blob('hermes_polytonic.kmx',$binary,[UIntPtr]$binary.Length,[ref]$keyboard)) {throw 'KMX load failed'}
try {
  $cases = Get-Content (Join-Path $PSScriptRoot 'cases.json') -Raw -Encoding utf8 | ConvertFrom-Json
  foreach ($case in $cases) {
    $state = [IntPtr]::Zero
    if ([HermesCore]::km_core_state_create($keyboard,(New-Object byte[] 32),[ref]$state)) {throw 'State creation failed'}
    try {
      $actual = [string]$case.initial
      foreach ($event in $case.events) {$actual = [HermesCore]::Apply($state,$actual,$event[0],$event[1])}
      if (-not [string]::Equals($actual,$case.expected,[StringComparison]::Ordinal)) {throw "Keys [$($case.keys)] produced [$actual], expected [$($case.expected)]"}
    } finally {[HermesCore]::km_core_state_dispose($state)}
  }
  "Windows Keyman Core $((Get-Item $engine).VersionInfo.FileVersion): $($cases.Count) KMX cases passed."
} finally {[HermesCore]::km_core_keyboard_dispose($keyboard)}
