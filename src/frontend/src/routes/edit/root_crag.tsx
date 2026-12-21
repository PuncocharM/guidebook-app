import {useParams} from "react-router";
import EditCragData from "../../components/EditCragData.tsx";
import {fetchRootCrags} from "../../api/vs.ts";
import {urlToId} from "../../utils.ts";

export default function EditRootCragRoute() {
    const {cragId} = useParams<{cragId: string}>()

    return <EditCragData
        cragId={cragId}
        apiPath="/root_crag"
        fetchF={() => {
            return fetchRootCrags()
                .then((r) => {
                    r.data = r.data.filter(c => urlToId(c.url) == cragId)
                    return r
                })
        }}
    />
}