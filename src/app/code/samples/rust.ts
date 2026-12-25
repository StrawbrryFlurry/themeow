export const rust = `«keyword|use» «namespace|std»«punctuation|::»«namespace|collections»«punctuation|::»«type|HashMap»«punctuation|;»

«comment|/// Seconds in one sidereal day.»
«keyword|const» «constant|SIDEREAL_DAY»«punctuation|:» «builtinType|f64» «punctuation|=» «constant|86_164.0905»«punctuation|;»

«punctuation|#[»«attribute|derive»«punctuation|(»«type|Debug»«punctuation|,» «type|Clone»«punctuation|,» «type|PartialEq»«punctuation|)]»
«keyword|pub enum» «type|Orbit» «punctuation|{»
    «constant|Circular» «punctuation|{» «property|radius»«punctuation|:» «builtinType|f64» «punctuation|},»
    «constant|Elliptic» «punctuation|{» «property|major»«punctuation|:» «builtinType|f64»«punctuation|,» «property|eccentricity»«punctuation|:» «builtinType|f64» «punctuation|},»
«punctuation|}»

«keyword|impl» «type|Orbit» «punctuation|{»
    «keyword|pub fn» «method|periapsis»«punctuation|(&»«keyword|self»«punctuation|) ->» «type|Option»«punctuation|<»«builtinType|f64»«punctuation|> {»
        «controlFlow|match» «keyword|self» «punctuation|{»
            «keyword|Self»«punctuation|::»«constant|Circular» «punctuation|{» «local|radius» «punctuation|} =>» «constant|Some»«punctuation|(*»«local|radius»«punctuation|),»
            «keyword|Self»«punctuation|::»«constant|Elliptic» «punctuation|{» «local|major»«punctuation|,» «local|eccentricity» «punctuation|}» «controlFlow|if» «punctuation|*»«local|eccentricity» «punctuation|<» «constant|1.0» «punctuation|=> {»
                «constant|Some»«punctuation|(»«local|major» «punctuation|* (»«constant|1.0» «punctuation|-» «local|eccentricity»«punctuation|))»
            «punctuation|}»
            «local|_» «punctuation|=>» «constant|None»«punctuation|,» «comment|// This one never comes back»
        «punctuation|}»
    «punctuation|}»
«punctuation|}»

«keyword|pub fn» «method|closest»«punctuation|<»«type|'a»«punctuation|>(»«parameter|orbits»«punctuation|: &»«type|'a HashMap»«punctuation|<»«type|String»«punctuation|,» «type|Orbit»«punctuation|>) ->» «type|Option»«punctuation|<&»«type|'a» «builtinType|str»«punctuation|> {»
    «keyword|let mut» «local|visits»«punctuation|:» «type|Vec»«punctuation|<»«local|_»«punctuation|> =» «parameter|orbits»
        «punctuation|.»«method|iter»«punctuation|()»
        «punctuation|.»«method|filter_map»«punctuation|(|(»«parameter|name»«punctuation|,» «parameter|orbit»«punctuation|)|» «constant|Some»«punctuation|((»«parameter|name»«punctuation|,» «parameter|orbit»«punctuation|.»«method|periapsis»«punctuation|()?)))»
        «punctuation|.»«method|collect»«punctuation|();»
    «local|visits»«punctuation|.»«method|sort_by»«punctuation|(|»«parameter|a»«punctuation|,» «parameter|b»«punctuation||» «parameter|a»«punctuation|.»«property|1»«punctuation|.»«method|total_cmp»«punctuation|(&»«parameter|b»«punctuation|.»«property|1»«punctuation|));»
    «method|println!»«punctuation|(»«string|"»«escape|{}» «string|comets, one day has» «escape|{»«constant|SIDEREAL_DAY»«escape|}» «string|seconds»«escape|\\n»«string|"»«punctuation|,» «local|visits»«punctuation|.»«method|len»«punctuation|());»
    «local|visits»«punctuation|.»«method|first»«punctuation|().»«method|map»«punctuation|(|(»«parameter|name»«punctuation|,» «local|_»«punctuation|)|» «parameter|name»«punctuation|.»«method|as_str»«punctuation|())»
«punctuation|}»`;
