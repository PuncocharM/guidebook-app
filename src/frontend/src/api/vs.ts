import axios from "axios";
import {config} from "../config.ts";
import {getCookie, urlToId} from "../utils.ts";

export interface PurchasedGuideAPI {
    title: string;
    subtitle: string;
    year: number;
    cover_image: string;
}

export interface HistogramBarAPI {
    label: string;
    count: number;
}

export interface GuideAPI {
    title: string;
    year: string;
    cover_image: string;
}

export interface RootCragAPI {
    name: string
    url: string
    bought: boolean
    latitude: number
    longitude: number
    histogram: HistogramBarAPI[]
    characteristics: string[]
    exposition: string
    expositions: string[]
    altitude: number
    approach_time: number
    family_friendly: boolean
    comfortable_base: boolean
    easy_parking: boolean
    gorgeous: boolean
    good_bolting: boolean
    peaceful: boolean
    for_beginners: boolean
    rain: boolean
    guide: GuideAPI
    [key: string]: any,
}

export interface CoverCharacteristic {
    name: string
    value: string
}

export interface CragAPI {
    name: string
    name8a?: string
    cover_image: string | null
    images: ImageAPI[] | null
    description: string
    guide: GuideAPI
    cover_characteristics: CoverCharacteristic[]
    characteristics: string[]
    histogram: HistogramBarAPI[]
}

export interface ApproachAPI {
    description: string
    image: string | null
    time: number
    parking_latitude: number | null
    parking_longitude: number | null
}

export interface SectorAPI {
    name: string
    url: string
}

export interface PitchAPI {
    name: string
    length: number
    comment: string
    difficulty_grade: string
}

export interface RouteAPI {
    number: number
    name: string
    beautiful: boolean
    pitches: PitchAPI[]
}

export interface ImageAPI {
    thumbnail_url: string
    url: string
}

export interface Sectors {
    sectors: SectorAPI[]
}

export interface SectorInstance {
    name: string
    histogram: any[]
    images: ImageAPI[]
    routes: RouteAPI[]
}

export function fetchRootCrags() {
    return axios.get<RootCragAPI[]>(config.databaseEndpoint + 'root_data_bought.json')
}

export async function fetchRootCragsFilter(setCrags: (x: RootCragAPI[]) => void, setError: (x: any) => void, title?: string, year?: string) {
    fetchRootCrags()
        .then(r => {
            setCrags(r.data
                .filter(r_1 => r_1.bought)
                .filter(r_2 => title == null || (r_2.guide.title == title && r_2.guide.year == year))
                .sort((a, b) => Number(urlToId(a.url)) - Number(urlToId(b.url)))
            );
        }).catch(e => {
            console.error(e);
            setError(e);
        })
}

export const api = axios.create({
    baseURL: config.databaseEndpoint,
})

export const apiAdmin = axios.create({
    baseURL: config.apiEndpoint,
    headers: {"X-API-Key": getCookie("ApiKey")}
})


export async function fetchCrag(cragId: string) {
    return api.get<CragAPI>(`/crags/${cragId}.json`)
}

export async function fetchApproach(cragId: string) {
    return api.get<ApproachAPI>(`/approaches/${cragId}.json`)
}

export async function fetchSectors(cragId: string) {
    return api.get<Sectors>(`/sectors/${cragId}.json`)
}


export async function fetchSectorInstance(cragId: string, sectorId: string) {
    return api.get<SectorInstance>(`/sector_instance/${cragId}_${sectorId}.json`)
}
