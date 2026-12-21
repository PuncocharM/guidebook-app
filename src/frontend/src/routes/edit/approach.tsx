import {useParams} from "react-router";
import EditCragData from "../../components/EditCragData.tsx";
import {fetchApproach} from "../../api/vs.ts";

export default function EditApproachRoute() {
    const {cragId} = useParams<{cragId: string}>()

    return <EditCragData
        cragId={cragId}
        apiPath="/approach"
        fetchF={() => fetchApproach(cragId!)}
    />
}