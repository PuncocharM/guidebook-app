import {NavLink} from "react-router";
import React, {useEffect, useState} from "react";
import {JsonEditor} from "json-edit-react";
import {ErrorDiv, LoadingSpinner, Panel} from "./utilComponents.tsx";
import "../styles/edit.scss"
import axios, {type AxiosResponse} from "axios";
import {config} from "../config.ts";


export default function EditCragData<T>({cragId, apiPath, fetchF}: {
    cragId: string | undefined
    apiPath: string
    fetchF: () => Promise<AxiosResponse<T>>
}) {
    const [data, setData] = useState<T | null>(null);
    const [error, setError] = useState<Error | null>(null);
    const [saving, setSaving] = useState<boolean>(false);
    const [savingError, setSavingError] = useState<Error | null>(null);
    const [saved, setSaved] = useState<boolean>(false);


    useEffect(() => {
        if (cragId == null) {
            setError(new Error("Error: cragId is empty"))
            return;
        }

        fetchF()
            .then(res => {
                setData(res.data)
            })
            .catch(e => {
                console.error(e);
                setError(e)
            })
    }, [cragId])


    const handleSaveClick = (e: React.MouseEvent) => {
        e.stopPropagation()
        setSaving(true);
        setSavingError(null);
        axios.patch<{}>(`${config.apiEndpoint}/crag/${cragId}${apiPath}`, data)
            .then(_ => {
                setSaving(false)
                setSaved(true)
            })
            .catch(e => {
                setSaving(false)
                setSavingError(e)
                console.error(e)
            })
    }


    const loaded = data != null
    const backToCragSection = <section><NavLink to={`/crag/${cragId}`}><i className="bi bi-chevron-left"></i> Back to crag page</NavLink></section>;


    if (error != null) {
        return (
            <div className="container">
                {backToCragSection}
                <section>
                    <Panel>
                        <ErrorDiv><strong>Error loading crag data:</strong> {error.name} / {error.message}</ErrorDiv>
                    </Panel>
                </section>
            </div>
        )
    } else if (!loaded) {
        return <div className="container">
            {backToCragSection}
            <section><Panel><LoadingSpinner/></Panel></section>
        </div>
    } else {
        return (
            <div className="container">
                {backToCragSection}
                <section>
                    <button
                        type="button"
                        className="btn btn-primary mb-2"
                        onClick={handleSaveClick}
                        disabled={saving}
                    >
                        Save
                    </button>
                    {savingError != null && (
                        <ErrorDiv>{savingError.name} / {savingError.message}</ErrorDiv>
                    )}
                    {saved && (
                        <div className="alert alert-success">Saved!</div>
                    )}
                    <JsonEditor
                        data={data}
                        setData={setData}
                        maxWidth={1000}
                        allowDrag={true}
                        collapse={1}
                        insertAtTop={"object"}
                    />
                </section>
            </div>
        )
    }
}