import React, {useEffect, useMemo, useState} from "react";
import {fetchRootCragsFilter, type RootCragAPI} from "../api/vs.ts";
import {ErrorDiv, LoadingSpinner} from "./utilComponents.tsx";
import {NavLink} from "react-router";
import {urlToId} from "../utils.ts";


export default function CragSearch({crags}: {
    crags?: RootCragAPI[]
}) {
    const [error, setError] = useState<Error | null>(null);
    const [fetching, setFetching] = useState<boolean>(false);
    const [loading, setLoading] = useState(false);
    const [inputText, setInputText] = useState<string>("");
    const [cragsState, setCragsState] = useState<RootCragAPI[] | null>(null);

    const shouldSearch = useMemo<boolean>(() => inputText != null && inputText.length >= 3, [inputText])

    useEffect(() => {
        if (!shouldSearch || cragsState != null || fetching) {
            return;
        }

        if (crags == null) {
            setFetching(true);
            fetchRootCragsFilter(setCragsState, setError).then(() => setFetching(false));
        } else {
            setCragsState(crags);
        }
    }, [shouldSearch])

    const doSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
        setInputText(e.currentTarget.value)
    }

    const searchResults = useMemo(() => {
        if (!shouldSearch) {
            return null;
        }

        if (cragsState == null) {
            if (error == null) {
                setLoading(true);
            }
            return null;
        }

        const inputTextLower = inputText.toLowerCase();
        const srs = cragsState.filter(c => c.name.toLowerCase().includes(String(inputTextLower)));
        setLoading(false);
        return srs
    }, [inputText, cragsState]);


    const inputForm = (
        <div className="input-group">
            <label className="input-group-text" htmlFor="search-input"><i className="bi bi-search"></i></label>
            <input type="text" className="form-control" placeholder="Search crags..."
                   name="search-input" id="search-input" onChange={doSearch} autoComplete="off"/>
        </div>
    )

    if (error != null) {
        return <>
            {inputForm}
            <ErrorDiv><strong>Error searching results:</strong> {error.name} / {error.message}</ErrorDiv>
        </>
    }

    if (loading) {
        return <>
            {inputForm}
            <LoadingSpinner/>
        </>
    }

    if (searchResults != null) {
        return <>
            {inputForm}
            <div className="list-group" style={{overflowY: "auto", maxHeight: "15em"}}>
                {searchResults.length == 0 ? <div  className="list-group-item">No results.</div>:
                    searchResults.map(c => {
                        const cragId = urlToId(c.url);
                        const url = `/crag/${cragId}`
                        return <NavLink to={url} type="button" className="list-group-item list-group-item-action" key={cragId}>{c.name}</NavLink>

                    })
                }
            </div>
        </>
    }

    return <>
        {inputForm}
    </>
}