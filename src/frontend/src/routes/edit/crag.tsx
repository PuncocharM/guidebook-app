import {useParams} from "react-router";
import EditCragData from "../../components/EditCragData.tsx";
import {fetchCrag} from "../../api/vs.ts";

export default function EditCragRoute() {
    const {cragId} = useParams<{cragId: string}>()

    return <EditCragData
        cragId={cragId}
        apiPath=""
        fetchF={() => fetchCrag(cragId!)}
    />
}