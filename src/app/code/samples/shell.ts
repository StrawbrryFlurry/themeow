export const shell = `«comment|#!/usr/bin/env bash»
«comment|# Imports last night's sightings and tells everyone.»
«method|set» «constant|-euo» «string|pipefail»

«keyword|readonly» «local|CATALOG»«punctuation|=»«string|"»«punctuation|\${»«local|CATALOG»«punctuation|:-»«local|$HOME»«punctuation|/»«local|observatory»«punctuation|/»«local|catalog»«string|.»«local|db»«punctuation|}»«string|"»
«local|since»«punctuation|=$(»«method|date» «constant|--date=»«string|"yesterday" +%F»«punctuation|)»
«local|count»«punctuation|=»«string|0»

«method|log»«punctuation|() {»
  «method|printf» «string|'%s  %s\\n' "»«punctuation|$(»«method|date» «string|+%T»«punctuation|)»«string|" "»«keyword|$*»«string|"» «punctuation|>&2»
«punctuation|}»

«controlFlow|for» «local|file» «controlFlow|in» «string|./sightings/"»«local|$since»«string|"-*.csv»«punctuation|;» «controlFlow|do»
  «punctuation|[[ -s» «string|"»«local|$file»«string|"» «punctuation|]] ||» «controlFlow|continue»
  «method|log» «string|"Importing» «punctuation|\${»«local|file»«punctuation|##*/}»«string|"»
  «controlFlow|if» «punctuation|!» «method|sqlite3» «string|"»«local|$CATALOG»«string|" ".import --csv» «local|$file» «string|sightings"»«punctuation|;» «controlFlow|then»
    «method|log» «string|"Could not read» «local|$file»«string|"»
    «method|exit» «constant|1»
  «controlFlow|fi»
  «local|count»«punctuation|=$((»«method|count» «string|+» «punctuation|$(»«method|wc» «constant|-l» «punctuation|<» «string|"»«local|$file»«string|"»«punctuation|)))»
«controlFlow|done»

«controlFlow|case» «string|"»«parameter|\${1»«punctuation|:-»«parameter|}»«string|"» «controlFlow|in»
  «string|--notify»«punctuation|)» «method|curl» «constant|--silent --data» «string|"stars=»«local|$count»«string|" "»«local|$WEBHOOK_URL»«string|"» «punctuation|;;»
  «punctuation|*)» «method|echo» «string|"Imported» «local|$count» «string|stars"» «punctuation|;;»
«controlFlow|esac»`;
