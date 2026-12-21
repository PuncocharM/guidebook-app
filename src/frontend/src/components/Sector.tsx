import {useEffect, useMemo, useState} from "react";
import {LoadingSpinner} from "./utilComponents.tsx";
import {config} from "../config.ts";
import {fetchSectorInstance, type ImageAPI, type SectorInstance} from "../api/vs.ts";
import {A8SearchRoute} from "./a8Search.tsx";
import {Link} from "react-router";
import {getCookie} from "../utils.ts";


export function Sector({cragId, sectorId, cragName}: { cragId: string, sectorId: string, cragName: string }) {
    const [sectorData, setSectorData] = useState<SectorInstance | null>(null);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        fetchSectorInstance(cragId, sectorId)
            .then(r => {
                setSectorData(r.data)
            })
            .catch(e => {
                console.error(e)
                setError(e)
            })
    }, [])

    const isAuthorized = useMemo(() => {
        const cookie = getCookie("ApiKey");
        return !!cookie && cookie !== "";
    }, [])

    if (error != null) {
        return <div className="alert alert-danger"><strong>Error loading sector: </strong>{error.name} / {error.message}</div>
    } else if (sectorData == null) {
        return <LoadingSpinner />
    } else {
        return (
            <div>
                <h4>{sectorData.name} {isAuthorized && <Link to={`/edit/crag/${cragId}/sector_instance/${sectorId}`} type="button" className="btn btn-outline-primary btn-sm float-end">Edit Sector</Link>}</h4>
                <div className="sector-images">
                    {sectorData.images.map((image: ImageAPI) => {
                        const image_file = image.url.split('/').slice(-1)[0];
                        return <div><img src={`${config.databaseEndpoint}images_optimized_topos/${image_file}.jpg`} alt="Topo image" /></div>
                    })}
                </div>
                <div className="table-responsive">
                    <table className="table table-routes">
                        <tbody>
                        {sectorData.routes.map(r => <tr>
                            <td>{r.number}</td>
                            <td>{r.name}</td>
                            {/*<td>{r.beautiful && <i className="bi bi-star-fill"></i>}</td>*/}
                            <td>{r.pitches.length > 0 && r.pitches[0].name != "L1" && r.pitches[0].name}</td>
                            <td>{r.pitches.length > 0 && r.pitches[0].difficulty_grade}</td>
                            <td>{r.pitches.length > 0 && r.pitches[0].length}m</td>
                            <td>{r.pitches.length > 0 && r.pitches[0].comment}</td>
                            <td>{r.pitches.length > 1 && (<>{r.pitches.slice(1).map((p,i) => <>
                            {i>0 && <br/>}
                                {r.pitches.length > 1 && p.name} {p.difficulty_grade} {p.length}m {p.comment}
                            </>)}</>)}</td>
                            <td><A8SearchRoute routeName={r.name} cragName={cragName} /></td>
                        </tr>)}
                        </tbody>
                    </table>
                </div>
            </div>
        )
    }
}