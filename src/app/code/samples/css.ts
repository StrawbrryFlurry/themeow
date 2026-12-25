export const css = `«punctuation|@»«keyword|import» «method|url»«punctuation|(»«string|"moon.css"»«punctuation|)» «method|layer»«punctuation|(»«parameter|base»«punctuation|);»

«escape|:»«attribute|root» «punctuation|{»
  «local|--night»«punctuation|: #»«constant|0b0f1a»«punctuation|;»
  «local|--glow»«punctuation|:» «method|oklch»«punctuation|(»«constant|78% 0.14 295»«punctuation|);»
«punctuation|}»

«comment|/* Stars twinkle, unless that makes you dizzy */»
«escape|.»«attribute|star»«escape|:»«attribute|nth-child»«punctuation|(»«constant|3n + 1»«punctuation|)»«escape|::»«attribute|before» «punctuation|{»
  «key|position»«punctuation|:» «constant|absolute»«punctuation|;»
  «key|inset»«punctuation|:» «constant|0 auto auto» «method|calc»«punctuation|(»«constant|100%» «punctuation|*» «method|var»«punctuation|(»«local|--x»«punctuation|));»
  «key|width»«punctuation|:» «constant|2px»«punctuation|;»
  «key|background»«punctuation|:» «method|var»«punctuation|(»«local|--glow»«punctuation|)» «constant|no-repeat»«punctuation|;»
  «key|content»«punctuation|:» «string|"»«escape|\\2605»«string|"»«punctuation|;»
  «key|animation»«punctuation|:» twinkle «constant|1.5s ease-in-out infinite alternate»«punctuation|;»
«punctuation|}»

«keyword|a»«escape|[»«attribute|href»«punctuation|^=»«string|"https://"»«escape|]:»«attribute|hover» «punctuation|>» «escape|.»«attribute|label» «punctuation|{»
  «key|color»«punctuation|:» «constant|white» «keyword|!important»«punctuation|;»
«punctuation|}»

«punctuation|@»«keyword|media» «punctuation|(»prefers-reduced-motion«punctuation|:» reduce«punctuation|) {»
  «escape|.»«attribute|star»«escape|::»«attribute|before» «punctuation|{»
    «key|animation»«punctuation|:» «constant|none»«punctuation|;»
  «punctuation|}»
«punctuation|}»

«punctuation|@»«keyword|keyframes» «parameter|twinkle» «punctuation|{»
  «attribute|from» «punctuation|{» «key|opacity»«punctuation|:» «constant|0.2»«punctuation|; }»
  «attribute|to» «punctuation|{» «key|opacity»«punctuation|:» «constant|1»«punctuation|;» «key|transform»«punctuation|:» «method|scale»«punctuation|(»«constant|1.4»«punctuation|)» «method|rotate»«punctuation|(»«constant|45deg»«punctuation|); }»
«punctuation|}»`;
