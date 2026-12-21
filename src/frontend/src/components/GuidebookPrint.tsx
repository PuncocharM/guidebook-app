import {useEffect, useState} from "react";
import {fetchRootCragsFilter, type RootCragAPI} from "../api/vs.ts";
import {urlToId} from "../utils.ts";
import {Crag} from "./Crag.tsx";
import {BackHomeButton} from "./utilComponents.tsx";

export function GuidebookPrint({title, year}: {title: string, year: string}) {
    const [error, setError] = useState<Error | null>(null);
    const [rootCrags, setRootCrags] = useState<RootCragAPI[]>([]);


    useEffect(() => {
        fetchRootCragsFilter((r => {
            setRootCrags(r
                    .filter(r => r.bought)
                    .filter(r =>  r.guide.title == title && r.guide.year == year)
                    .sort((a,b) => Number(urlToId(a.url)) - Number(urlToId(b.url)))
                )
        }), (e) => {
                console.error(e)
                setError(e)
            }, title, year).finally()
    }, [])

    if (error != null) {
        return <div className="container">
            <section><BackHomeButton /></section>
            <section><div className="alert alert-danger"><strong>Error: </strong>{error.message}</div></section>
        </div>
    }

    return <div className="container">
        <section>
            <h1>{title} ({year})</h1>
            {/*<div className="table-responsive">*/}
            {/*    <CragIndex crags={rootCrags}/>*/}
            {/*</div>*/}
        </section>
        <section>
            {rootCrags.map(crag => <Crag cragId={urlToId(crag.url)} printMode={true} />)}
        </section>
    </div>
}