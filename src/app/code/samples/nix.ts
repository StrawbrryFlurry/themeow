export const nix = `«comment|# Star catalog service and its nightly import»
«punctuation|{»
  «parameter|config»«punctuation|,»
  «parameter|lib»«punctuation|,»
  «parameter|pkgs»«punctuation|,»
  «punctuation|...»
«punctuation|}»«punctuation|:»
«keyword|let»
  «local|cfg »«punctuation|= »«parameter|config»«punctuation|.»«nixAttribute|services»«punctuation|.»«nixAttribute|observatory»«punctuation|;»
  «local|port »«punctuation|= »«constant|8420»«punctuation|;»
  «local|mkUnit »«punctuation|= »«parameter|name»«punctuation|: »«parameter|script»«punctuation|: »«punctuation|{»
    «key|description »«punctuation|= »«string|"Observatory »«escape|$»«punctuation|{»«parameter|name»«punctuation|}»«string|"»«punctuation|;»
    «key|serviceConfig»«punctuation|.»«key|ExecStart »«punctuation|= »«parameter|lib»«punctuation|.»«nixAttribute|getExe »«parameter|script»«punctuation|;»
  «punctuation|}»«punctuation|;»
«keyword|in»
«punctuation|{»
  «key|options»«punctuation|.»«key|services»«punctuation|.»«key|observatory »«punctuation|= »«punctuation|{»
    «key|enable »«punctuation|= »«parameter|lib»«punctuation|.»«nixAttribute|mkEnableOption »«string|"the star catalog"»«punctuation|;»
    «key|stars »«punctuation|= »«parameter|lib»«punctuation|.»«nixAttribute|mkOption »«punctuation|{»
      «key|type »«punctuation|= »«parameter|lib»«punctuation|.»«nixAttribute|types»«punctuation|.»«nixAttribute|listOf »«parameter|lib»«punctuation|.»«nixAttribute|types»«punctuation|.»«nixAttribute|str»«punctuation|;»
      «key|default »«punctuation|= »«punctuation|[»«punctuation| »«punctuation|]»«punctuation|;»
    «punctuation|}»«punctuation|;»
  «punctuation|}»«punctuation|;»

  «key|config »«punctuation|= »«parameter|lib»«punctuation|.»«nixAttribute|mkIf »«local|cfg»«punctuation|.»«nixAttribute|enable »«punctuation|{»
    «key|environment»«punctuation|.»«key|systemPackages »«punctuation|= »«keyword|with »«parameter|pkgs»«punctuation|; »«punctuation|[»
      «nixAttribute|stellarium»
      «nixAttribute|jq»
    «punctuation|]»«punctuation|;»

    «key|systemd»«punctuation|.»«key|services »«punctuation|= »«punctuation|{»
      «key|import »«punctuation|= »«local|mkUnit »«string|"import" »«constant|./import.sh»«punctuation|;»
      «key|web »«punctuation|= »«local|mkUnit »«string|"web" »«parameter|pkgs»«punctuation|.»«nixAttribute|caddy »«punctuation|// »«punctuation|{»
        «key|enable »«punctuation|= »«constant|true»«punctuation|;»
      «punctuation|}»«punctuation|;»
    «punctuation|}»«punctuation|;»

    «key|networking»«punctuation|.»«key|firewall»«punctuation|.»«key|allowedTCPPorts »«punctuation|= »«punctuation|[»«punctuation| »«local|port »«punctuation|]»«punctuation|;»
    «key|assertions »«punctuation|= »«method|map »«punctuation|(»«parameter|star»«punctuation|: »«punctuation|{»
      «key|assertion »«punctuation|= »«type|builtins»«punctuation|.»«method|stringLength »«parameter|star »«punctuation|>»«punctuation| »«constant|0»«punctuation|;»
      «key|message »«punctuation|= »«string|"Every star needs a name"»«punctuation|;»
    «punctuation|}»«punctuation|)»«punctuation| »«local|cfg»«punctuation|.»«nixAttribute|stars»«punctuation|;»
  «punctuation|}»«punctuation|;»
«punctuation|}»`;
