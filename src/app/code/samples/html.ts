export const html = `«punctuation|<!»«keyword|doctype» «attribute|html»«punctuation|>»
«punctuation|<»«keyword|html» «attribute|lang»«punctuation|=»«string|"en"»«punctuation|>»
  «punctuation|<»«keyword|head»«punctuation|>»
    «punctuation|<»«keyword|meta» «attribute|charset»«punctuation|=»«string|"utf-8"» «punctuation|/>»
    «punctuation|<»«keyword|title»«punctuation|>»Tonight's sky«punctuation|</»«keyword|title»«punctuation|>»
    «punctuation|<»«keyword|link» «attribute|rel»«punctuation|=»«string|"stylesheet"» «attribute|href»«punctuation|=»«string|"night-sky.css"» «punctuation|/>»
    «punctuation|<»«keyword|script» «attribute|type»«punctuation|=»«string|"module"»«punctuation|>»
      «keyword|const» «local|sky» «punctuation|=» «local|document»«punctuation|.»«method|querySelector»«punctuation|(»«string|"#sky"»«punctuation|);»
      «local|sky»«punctuation|.»«method|addEventListener»«punctuation|(»«string|"click"»«punctuation|, ()» «keyword|=>» «local|sky»«punctuation|.»«property|classList»«punctuation|.»«method|toggle»«punctuation|(»«string|"open"»«punctuation|));»
    «punctuation|</»«keyword|script»«punctuation|>»
  «punctuation|</»«keyword|head»«punctuation|>»
  «punctuation|<»«keyword|body»«punctuation|>»
    «comment|<!-- Filled by the nightly import -->»
    «punctuation|<»«keyword|main» «attribute|id»«punctuation|=»«string|"sky"» «attribute|class»«punctuation|=»«string|"grid dark"» «attribute|data-stars»«punctuation|=»«string|"42"»«punctuation|>»
      «punctuation|<»«keyword|h1»«punctuation|>»Good evening «escape|&amp;» clear skies«punctuation|</»«keyword|h1»«punctuation|>»
      «punctuation|<»«keyword|p»«punctuation|>»The next comet passes in «punctuation|<»«keyword|strong»«punctuation|>»3 days«punctuation|</»«keyword|strong»«punctuation|>».«punctuation|</»«keyword|p»«punctuation|>»
      «punctuation|<»«keyword|a» «attribute|href»«punctuation|=»«string|"/comets?sort=next"» «attribute|target»«punctuation|=»«string|"_blank"»«punctuation|>»See all comets«punctuation|</»«keyword|a»«punctuation|>»
      «punctuation|<»«keyword|label»«punctuation|>»
        Find a star
        «punctuation|<»«keyword|input» «attribute|type»«punctuation|=»«string|"search"» «attribute|placeholder»«punctuation|=»«string|"Vega"» «attribute|disabled» «punctuation|/>»
      «punctuation|</»«keyword|label»«punctuation|>»
      «punctuation|<»«keyword|button» «attribute|type»«punctuation|=»«string|"submit"»«punctuation|>»Remind me«punctuation|</»«keyword|button»«punctuation|>»
    «punctuation|</»«keyword|main»«punctuation|>»
  «punctuation|</»«keyword|body»«punctuation|>»
«punctuation|</»«keyword|html»«punctuation|>»`;
