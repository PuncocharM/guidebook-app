import {type RouteConfig, index, route, prefix} from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),
    route("/guidebook/:title/:year","routes/guidebook_route.tsx", {id: "guidebook"}),
    route("/all-guidebooks","routes/guidebook_route.tsx", {id: "all-guidebooks"}),
    route("/crag/:cragId","routes/crag_route.tsx"),
    route("/guidebook/:title/:year/print", "routes/guidebook_print.tsx"),
    ...prefix("/edit", [
        route("/root_crag/:cragId", "routes/edit/root_crag.tsx"),
        route("/crag/:cragId", "routes/edit/crag.tsx"),
        route("/crag/:cragId/approach", "routes/edit/approach.tsx"),
        route("/crag/:cragId/sectors", "routes/edit/sectors.tsx"),
        route("/crag/:cragId/sector_instance/:sectorId", "routes/edit/sector_instance.tsx"),
    ])
] satisfies RouteConfig;
