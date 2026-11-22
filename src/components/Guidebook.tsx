import React, {useEffect, useMemo, useState} from "react";
import type {RootCragAPI} from "../api/vs.ts";
import {config} from "../config.ts";
import {ceilToStep, url_to_id, usePersistentState} from "../utils.ts";
import {NavLink} from "react-router";

import {BackHomeButton, LoadingSpinner, NBSpace, Panel} from "./utilComponents.tsx";
import CragMap from "./CragMap.tsx";
import {CragIndex, type Tag, TAGS} from "./CragIndex.tsx";
import axios from "axios";
import "bootstrap/dist/js/bootstrap.min.js"


/** Grades 1a, 1b, 1c, 2a ... 9c. Slider positions are indices into this list. */
const GRADES: string[] = Array.from({length: 9}, (_, i) => ["a", "b", "c"].map(l => `${i + 1}${l}`)).flat()
const MAX_GRADE = GRADES.length - 1

type OpenRange = [number, number | null]

const ALTITUDE_STEP = 50
const APPROACH_STEP = 5
const DEFAULT_OPEN_RANGE: OpenRange = [0, null]
const DEFAULT_GRADE_RANGE: [number, number] = [0, MAX_GRADE]

const EXPOSITIONS_ORDER = ["Nord-ovest", "Nord", "Nord-est", "Est", "Sud-est", "Sud", "Sud-ovest", "Ovest"]


function gradeIndex(label: string): number | null {
    const m = /^([1-9])([abc])/i.exec(label.trim())
    if (!m) return null
    return (Number(m[1]) - 1) * 3 + "abc".indexOf(m[2].toLowerCase())
}

function matchesOpenRange(value: number, [lo, hi]: OpenRange): boolean {
    return value >= lo && (hi == null || value <= hi)
}


function RangeFilter({label, active, onReset, className, min, max, step, lo, hi, format, onChange}: {
    label: string
    active: boolean
    onReset: () => void
    className?: string
    min: number
    max: number
    step: number
    lo: number
    hi: number | null
    format: (value: number, isUpperEnd: boolean) => string
    onChange: (lo: number, hi: number) => void
}) {
    // Clamp the values to the max of the scale (can happen when retrieving stored values)
    lo = Math.min(lo, max)
    hi = Math.min(hi ?? max, max)

    const span = max - min || 1
    const loFraction = (lo - min) / span
    const hiFraction = (hi - min) / span
    // When both thumbs overlap, keep the one that can still move on top
    const loOnTop = lo > min + span / 2


    return <div className={className}>
        <div className="d-flex justify-content-between align-items-center mb-1">
            <div className="fw-semibold">{label}</div>
            <div className="small text-body-secondary">{format(lo, false)} – {format(hi, true)}</div>
            <button type="button" className="btn btn-sm btn-outline-secondary py-0" disabled={!active}
                    onClick={onReset} title={`Reset ${label.toLowerCase()} filter`}>
                <i className="bi bi-x-circle"></i><NBSpace/>Reset
            </button>
        </div>
        <div className="dual-range">
            <div className="dual-range-track"></div>
            <div className="dual-range-fill" style={{
                left: `calc(.5rem + (100% - 1rem) * ${loFraction})`,
                width: `calc((100% - 1rem) * ${hiFraction - loFraction})`,
            }}></div>
            <input type="range" className="form-range" aria-label="Minimum" min={min} max={max} step={step}
                   value={lo} style={{zIndex: loOnTop ? 2 : 1}}
                   onChange={e => onChange(Math.min(Number(e.target.value), hi), hi)}/>
            <input type="range" className="form-range" aria-label="Maximum" min={min} max={max} step={step}
                   value={hi} style={{zIndex: loOnTop ? 1 : 2}}
                   onChange={e => onChange(lo, Math.max(Number(e.target.value), lo))}/>
        </div>
    </div>
}


function MultipleChoiceFilter({label, active, onReset, className, idPrefix, options, selected, onChange}: {
    label: string
    active: boolean
    onReset: () => void
    className?: string
    idPrefix: string
    options: Tag[]
    selected: string[]
    onChange: (selected: string[]) => void
}) {
    return <div className={className}>
        <div className="d-flex justify-content-between align-items-center mb-1">
            <span className="fw-semibold">{label}</span>
            <button type="button" className="btn btn-sm btn-outline-secondary py-0" disabled={!active}
                    onClick={onReset} title={`Reset ${label.toLowerCase()} filter`}>
                <i className="bi bi-x-circle"></i><NBSpace/>Reset
            </button>
        </div>
        <div className="d-flex flex-wrap gap-1">
            {options.map((o, i) => {
                const id = `${idPrefix}-${i}`
                const checked = selected.includes(o.value)
                return <React.Fragment key={o.value}>
                    <input type="checkbox" className="btn-check" id={id} autoComplete="off" checked={checked}
                           onChange={() => onChange(checked ? selected.filter(v => v !== o.value) : [...selected, o.value])}/>
                    <label className="btn btn-sm btn-outline-primary" htmlFor={id}>{o.label}</label>
                </React.Fragment>
            })}
        </div>
    </div>
}


function _Guidebook({crags, title, year}: {
    title: string | undefined,
    year: string | undefined
    crags: RootCragAPI[],
}) {
    const [expositionFilter, setExpositionFilter] = usePersistentState<string[]>('crag-index-filter-expositions', [])
    const [altitudeFilter, setAltitudeFilter] = usePersistentState<OpenRange>('crag-index-filter-altitude', DEFAULT_OPEN_RANGE)
    const [approachFilter, setApproachFilter] = usePersistentState<OpenRange>('crag-index-filter-approach', DEFAULT_OPEN_RANGE)
    const [gradeFilter, setGradeFilter] = usePersistentState<[number, number]>('crag-index-filter-grades', DEFAULT_GRADE_RANGE)
    const [tagFilter, setTagFilter] = usePersistentState<string[]>('crag-index-filter-tags', [])

    const altitudeMax = useMemo(() => ceilToStep(Math.max(0, ...crags.map(c => c.altitude)), ALTITUDE_STEP), [crags])
    const approachMax = useMemo(() => ceilToStep(Math.max(0, ...crags.map(c => c.approach_time)), APPROACH_STEP), [crags])
    const expositionOptions = useMemo<Tag[]>(() => {
        const rank = (e: string) => EXPOSITIONS_ORDER.includes(e) ? EXPOSITIONS_ORDER.indexOf(e) : EXPOSITIONS_ORDER.length
        return Array.from(new Set(crags.flatMap(c => c.expositions)))
            .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
            .map(e => ({value: e, label: e}))
    }, [crags])
    const tagOptions = TAGS

    const expositionActive = expositionFilter.length > 0
    const altitudeActive = altitudeFilter[0] > 0 || altitudeFilter[1] != null
    const approachActive = approachFilter[0] > 0 || approachFilter[1] != null
    const gradeActive = gradeFilter[0] > 0 || gradeFilter[1] < MAX_GRADE
    const tagActive = tagFilter.length > 0
    const anyFiltersActive = expositionActive || altitudeActive || approachActive || gradeActive || tagActive

    const resetAllFilters = () => {
        setExpositionFilter([])
        setAltitudeFilter(DEFAULT_OPEN_RANGE)
        setApproachFilter(DEFAULT_OPEN_RANGE)
        setGradeFilter(DEFAULT_GRADE_RANGE)
        setTagFilter([])
    }

    const cragMatchesFilters = (c: RootCragAPI) => {
        if (expositionActive && !c.expositions.some(e => expositionFilter.includes(e))) return false
        if (altitudeActive && !matchesOpenRange(c.altitude, altitudeFilter)) return false
        if (approachActive && !matchesOpenRange(c.approach_time, approachFilter)) return false
        if (gradeActive && !c.histogram.some(h => {
            const g = gradeIndex(h.label)
            return h.count > 0 && g != null && g >= gradeFilter[0] && g <= gradeFilter[1]
        })) return false
        if (tagActive && !tagFilter.every(t => c[t])) return false

        return true
    }

    const filteredCrags = crags.filter(cragMatchesFilters)


    return <div className="container">
        <section>
            <NavLink to="/"><i className="bi bi-chevron-left"></i> Back to Guidebooks</NavLink>
        </section>
        <section>
            {title == null ? <h1>All crags</h1> : <h1>{title} ({year}) <NavLink className="link-print" to="./print"><i
                className="bi bi-printer"></i></NavLink></h1>}

            <div className="accordion mb-2">
                <div className="accordion-item">
                    <h2 className="accordion-header">
                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse"
                                data-bs-target="#collapseFilters" aria-expanded="false" aria-controls="collapseFilters">
                            Filters {anyFiltersActive && "(active)"}
                        </button>
                    </h2>
                    <div id="collapseFilters" className="accordion-collapse collapse">
                        <div className="accordion-body">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <div className="d-flex align-items-center gap-3">
                                    <span
                                        className="small text-body-secondary">Showing {filteredCrags.length} of {crags.length} crags</span>
                                    <button type="button" className="btn btn-sm btn-secondary" disabled={!anyFiltersActive}
                                            onClick={resetAllFilters}>
                                        <i className="bi bi-arrow-counterclockwise"></i><NBSpace/>Reset all
                                    </button>
                                </div>
                            </div>
                            <div className="row g-3">
                                <RangeFilter
                                    className="col-12 col-md-4"
                                    label="Altitude"
                                    active={altitudeActive}
                                    min={0} max={altitudeMax} step={ALTITUDE_STEP} lo={altitudeFilter[0]}
                                    hi={altitudeFilter[1]}
                                    format={(v, upper) => upper && v >= altitudeMax ? "∞" : `${v}m`}
                                    onReset={() => setAltitudeFilter(DEFAULT_OPEN_RANGE)}
                                    onChange={(lo, hi) => setAltitudeFilter([lo, hi >= altitudeMax ? null : hi])}
                                />
                                <RangeFilter
                                    className="col-12 col-md-4" label="Approach time" active={approachActive}
                                    onReset={() => setApproachFilter(DEFAULT_OPEN_RANGE)}
                                    min={0} max={approachMax} step={APPROACH_STEP} lo={approachFilter[0]}
                                    hi={approachFilter[1]}
                                    format={(v, upper) => upper && v >= approachMax ? "∞" : `${v} min`}
                                    onChange={(lo, hi) => setApproachFilter([lo, hi >= approachMax ? null : hi])}
                                />
                                <RangeFilter
                                    className="col-12 col-md-4" label="Grades" active={gradeActive}
                                    onReset={() => setGradeFilter(DEFAULT_GRADE_RANGE)}
                                    min={0} max={MAX_GRADE} step={1} lo={gradeFilter[0]} hi={gradeFilter[1]}
                                    format={v => GRADES[v]}
                                    onChange={(lo, hi) => setGradeFilter([lo, hi])}
                                />
                                <MultipleChoiceFilter
                                    className="col-12 col-md-6 col-lg-8" label="Expositions" active={expositionActive}
                                    onReset={() => setExpositionFilter([])}
                                    idPrefix="crag-filter-exposition" options={expositionOptions}
                                    selected={expositionFilter} onChange={setExpositionFilter}
                                />
                                <MultipleChoiceFilter
                                    className="col-12" label="Tags" active={tagActive} onReset={() => setTagFilter([])}
                                    idPrefix="crag-filter-tag" options={tagOptions} selected={tagFilter}
                                    onChange={setTagFilter}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mb-3">
                <CragMap crags={filteredCrags} guidebookId={title + '-' + year}/>
            </div>

            <CragIndex crags={filteredCrags}/>
        </section>
    </div>
}


export default function Guidebook({title, year}: { title: string | undefined, year: string | undefined }) {
    const [error, setError] = useState<Error | null>(null);
    const [crags, setCrags] = useState<RootCragAPI[] | null>(null);


    useEffect(() => {
        axios.get<RootCragAPI[]>(config.ROOT_PATH + 'root_data.json')
            .then(r => {
                setCrags(r.data
                    .filter(r => r.bought)
                    .filter(r => title == null || (r.guide.title == title && r.guide.year == year))
                    .sort((a, b) => Number(url_to_id(a.url)) - Number(url_to_id(b.url)))
                )
            })
            .catch(e => {
                console.error(e)
                setError(e)
            })
    }, [])


    if (error != null) {
        return <div className="container">
            <section><BackHomeButton/></section>
            <section><Panel>
                <div className="alert alert-danger"><strong>Error:</strong> {error.message}</div>
            </Panel></section>
        </div>
    } else if (crags == null) {
        return <div className="container">
            <section><BackHomeButton/></section>
            <section><Panel><LoadingSpinner/></Panel></section>
        </div>
    } else {
        return <_Guidebook title={title} year={year} crags={crags}/>
    }
}