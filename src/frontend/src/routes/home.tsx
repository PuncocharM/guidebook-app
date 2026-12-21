import {useEffect, useState} from "react";
import {config} from "../config.ts";
import {api, type PurchasedGuideAPI} from "../api/vs.ts";
import {LoadingSpinner, Panel} from "../components/utilComponents.tsx";
import "../styles/home.scss"
import { NavLink } from "react-router";
import CragSearch from "../components/CragSearch.tsx";


export default function Home() {
    const [purchasedGuides, setPurchasedGuides] = useState<PurchasedGuideAPI[]>()

    useEffect(() => {
        api.get<PurchasedGuideAPI[]>('/purchased_guides.json ')
            .then(r => {
                setPurchasedGuides(r.data)
            })
            .catch(e => {
                console.error(e)
            })
    }, [])

    if (purchasedGuides == null) {
        return <div className="container"><Panel><LoadingSpinner /></Panel></div>
    }

    return <div className="container">
        <div className="container guidebooks">
            <div className="row mb-2">
                <CragSearch />
            </div>
            <div className="row mb-2">
                <NavLink to="/all-guidebooks/">Browse crags from all guidebooks</NavLink>
            </div>
            <div className="row">
                {purchasedGuides.map(g => <div className="col col-sm-3 col-lg-2 text-center">
                    <div className="card">
                        <NavLink to={`/guidebook/${g.title}/${g.year}`}>
                            <div className="card-body">
                                <div><img
                                    src={config.databaseEndpoint + "images_book_covers/" + g.cover_image.split("/").slice(-1)[0]}
                                    alt="Book cover image"/></div>
                                <div>{g.title}</div>
                                <div>{g.year}</div>
                            </div>
                        </NavLink>
                    </div>
                </div>)}
            </div>

        </div>
    </div>
}