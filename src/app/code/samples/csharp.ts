export const csharp = `«keyword|namespace» «namespace|Observatory.Catalog.Storage»«punctuation|;»

«comment|// Keeps every sighting, one row per star and night.»
«comment|// »«todo|TODO: merge duplicate sightings before writing»
«punctuation|[»«attribute|Service»«punctuation|(»«type|Lifetime»«punctuation|.»«constant|Scoped»«punctuation|)]»
«keyword|internal sealed class» «type|SightingStore»«punctuation|(»
    «builtinType|string» «parameter|connectionString»«punctuation|,»
    «type|ILogger»«punctuation|<»«type|SightingStore»«punctuation|>» «parameter|logger»
«punctuation|) :» «type|CatalogStore»
«punctuation|{»
    «keyword|private const» «builtinType|int» «constant|BatchSize» «punctuation|=» «constant|250»«punctuation|;»
    «keyword|private readonly» «type|TimeSpan» «field|_timeout» «punctuation|=» «type|TimeSpan»«punctuation|.»«method|FromSeconds»«punctuation|(»«constant|30»«punctuation|);»

    «keyword|public» «builtinType|string» «property|Region» «punctuation|{» «keyword|get»«punctuation|;» «keyword|init»«punctuation|; } =» «string|"north"»«punctuation|;»

    «keyword|public override async» «type|Task»«punctuation|<»«builtinType|int»«punctuation|>» «method|SaveAsync»«punctuation|(»
        «unresolved|StarEntry» «parameter|entry»«punctuation|,»
        «type|CancellationToken» «parameter|ct» «punctuation|=» «keyword|default»
    «punctuation|)»
    «punctuation|{»
        «controlFlow|if» «punctuation|(»«parameter|entry»«punctuation|.»«property|Magnitude» «keyword|is null or» «punctuation|>» «constant|6.5»«punctuation|)»
            «controlFlow|return» «constant|0»«punctuation|;»

        «keyword|await using var» «local|session» «punctuation|=» «keyword|await» «method|OpenSessionAsync»«punctuation|(»«parameter|ct»«punctuation|);»
        «keyword|var» «local|names» «punctuation|=» «parameter|entry»«punctuation|.»«property|Aliases»«punctuation|.»«method|Where»«punctuation|(»«parameter|n» «punctuation|=>» «parameter|n»«punctuation|.»«property|Length» «punctuation|>» «constant|2»«punctuation|).»«method|ToList»«punctuation|();»

        «parameter|logger»«punctuation|.»«method|LogInformation»«punctuation|(»«string|$"Saving »«escape|{»«parameter|entry»«punctuation|.»«property|Name»«escape|}»«string| in »«escape|{»«property|Region»«escape|}\\n»«string|"»«punctuation|);»
        «controlFlow|return» «keyword|await» «local|session»«punctuation|.»«method|MergeAsync»«punctuation|(»«local|names»«punctuation|,» «constant|BatchSize»«punctuation|,» «field|_timeout»«punctuation|);»
    «punctuation|}»
«punctuation|}»`;
