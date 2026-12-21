import {useParams} from "react-router";
import EditCragData from "../../components/EditCragData.tsx";
import {fetchSectors} from "../../api/vs.ts";

export default function EditSectorsRoute() {
    const {cragId} = useParams<{cragId: string}>()

    return <EditCragData
        cragId={cragId}
        apiPath="/sectors"
        fetchF={() => fetchSectors(cragId!)}
    />
}