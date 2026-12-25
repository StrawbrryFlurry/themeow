export const typescript = `«keyword|import »«punctuation|{»«punctuation| »«parameter|Telescope»«punctuation|, »«keyword|type »«parameter|Sighting »«punctuation|}»«punctuation| »«keyword|from »«string|'./telescope'»«punctuation|;»

«keyword|const »«local|DEFAULT_REGION »«punctuation|= »«string|'north'»«punctuation|;»

«keyword|export interface »«type|CatalogOptions »«punctuation|{»
  «field|region»«punctuation|: »«builtinType|string»«punctuation|;»
  «field|limit»«punctuation|?: »«builtinType|number»«punctuation|;»
«punctuation|}»

«comment|// »«todo|TODO: merge duplicate sightings before saving»
«keyword|export class »«type|StarCatalog»«punctuation|<»«type|T »«keyword|extends »«type|Sighting»«punctuation|>»«punctuation| »«punctuation|{»
  «keyword|private readonly »«field|cache »«punctuation|= »«keyword|new »«type|Map»«punctuation|<»«builtinType|string»«punctuation|, »«type|T»«punctuation|>»«punctuation|(»«punctuation|)»«punctuation|;»

  «keyword|constructor»«punctuation|(»
    «keyword|private »«parameter|telescope»«punctuation|: »«type|Telescope»«punctuation|,»
    «keyword|protected »«parameter|options»«punctuation|: »«type|CatalogOptions»«punctuation|,»
  «punctuation|)»«punctuation| »«punctuation|{»«punctuation|}»

  «keyword|async »«method|find»«punctuation|(»«parameter|name»«punctuation|: »«builtinType|string»«punctuation|)»«punctuation|: »«type|Promise»«punctuation|<»«type|T »«punctuation|| »«builtinType|undefined»«punctuation|>»«punctuation| »«punctuation|{»
    «keyword|const »«local|region »«punctuation|= »«keyword|this»«punctuation|.»«property|options»«punctuation|.»«property|region »«punctuation|?? »«local|DEFAULT_REGION»«punctuation|;»
    «keyword|if »«punctuation|(»«keyword|this»«punctuation|.»«property|cache»«punctuation|.»«method|has»«punctuation|(»«parameter|name»«punctuation|)»«punctuation|)»«punctuation| »«punctuation|{»
      «keyword|return this»«punctuation|.»«property|cache»«punctuation|.»«method|get»«punctuation|(»«parameter|name»«punctuation|)»«punctuation|;»
    «punctuation|}»
    «keyword|const »«local|response »«punctuation|= »«keyword|await »«method|fetch»«punctuation|(»«string|\`/stars/»«escape|$»«punctuation|{»«local|region»«punctuation|}»«string|/»«escape|$»«punctuation|{»«parameter|name»«punctuation|}»«string|\`»«punctuation|)»«punctuation|;»
    «keyword|if »«punctuation|(»«local|response»«punctuation|.»«property|status »«punctuation|=== »«constant|404»«punctuation|)»«punctuation| »«punctuation|{»
      «keyword|throw new »«type|Error»«punctuation|(»«string|'No star with that name'»«punctuation|)»«punctuation|;»
    «punctuation|}»
    «keyword|return this»«punctuation|.»«property|telescope»«punctuation|.»«method|focus»«punctuation|<»«type|T»«punctuation|>»«punctuation|(»«keyword|await »«local|response»«punctuation|.»«method|json»«punctuation|(»«punctuation|)»«punctuation|, »«punctuation|{»«punctuation| »«field|retries»«punctuation|: »«constant|3 »«punctuation|}»«punctuation|)»«punctuation|;»
  «punctuation|}»
«punctuation|}»`;
