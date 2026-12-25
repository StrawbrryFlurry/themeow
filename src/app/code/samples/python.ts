export const python = `«string|"""Predicts which nights are worth staying up for."""»

«keyword|import» «namespace|math»
«keyword|from» «namespace|dataclasses» «keyword|import» «method|dataclass»«punctuation|,» «method|field»
«keyword|from» «namespace|datetime» «keyword|import» «type|datetime»

«constant|CLOUD_LIMIT» «punctuation|=» «constant|0.35»


«punctuation|@»«attribute|dataclass»«punctuation|(»«parameter|frozen»«punctuation|=»«constant|True»«punctuation|)»
«keyword|class» «type|Night»«punctuation|:»
    «property|start»«punctuation|:» «type|datetime»
    «property|clouds»«punctuation|:» «type|float» «punctuation|=» «constant|0.0»
    «property|moon»«punctuation|:» «type|float» «punctuation|=» «method|field»«punctuation|(»«parameter|default»«punctuation|=»«constant|0.5»«punctuation|,» «parameter|repr»«punctuation|=»«constant|False»«punctuation|)»

    «punctuation|@»«type|property»
    «keyword|def» «method|is_clear»«punctuation|(»«keyword|self»«punctuation|) ->» «type|bool»«punctuation|:»
        «controlFlow|return» «keyword|self»«punctuation|.»«property|clouds» «punctuation|<» «constant|CLOUD_LIMIT»


«keyword|async def» «method|best_nights»«punctuation|(»«parameter|nights»«punctuation|:» «type|list»«punctuation|[»«type|Night»«punctuation|],» «parameter|limit»«punctuation|:» «type|int» «punctuation|=» «constant|3»«punctuation|) ->» «type|list»«punctuation|[»«type|Night»«punctuation|]:»
    «comment|# A bright moon hides everything fainter than magnitude 4»
    «local|clear» «punctuation|= [»«local|night» «controlFlow|for» «local|night» «controlFlow|in» «parameter|nights» «controlFlow|if» «local|night»«punctuation|.»«property|is_clear» «keyword|and» «local|night»«punctuation|.»«property|moon» «punctuation|<» «constant|0.6»«punctuation|]»
    «controlFlow|if» «keyword|not» «local|clear»«punctuation|:»
        «controlFlow|raise» «type|LookupError»«punctuation|(»«string|f"No clear night in the next» «escape|{»«method|len»«punctuation|(»«parameter|nights»«punctuation|)»«escape|}» «string|days»«escape|\\n»«string|"»«punctuation|)»

    «local|clear»«punctuation|.»«method|sort»«punctuation|(»«parameter|key»«punctuation|=»«keyword|lambda» «parameter|night»«punctuation|: (»«parameter|night»«punctuation|.»«property|clouds»«punctuation|,» «parameter|night»«punctuation|.»«property|moon»«punctuation|))»
    «controlFlow|for» «local|index»«punctuation|,» «local|night» «controlFlow|in» «method|enumerate»«punctuation|(»«local|clear»«punctuation|[:»«parameter|limit»«punctuation|],» «parameter|start»«punctuation|=»«constant|1»«punctuation|):»
        «method|print»«punctuation|(»«string|f"»«escape|{»«local|index»«escape|}»«string|.» «escape|{»«local|night»«punctuation|.»«property|start»«punctuation|.»«method|date»«punctuation|()»«escape|}»«string|,» «escape|{»«namespace|math»«punctuation|.»«method|floor»«punctuation|(»«local|night»«punctuation|.»«property|clouds» «punctuation|*» «constant|100»«punctuation|)»«escape|}»«string|% clouds"»«punctuation|)»
    «controlFlow|return» «local|clear»«punctuation|[:»«parameter|limit»«punctuation|]»`;
