import {useParams} from "react-router";
import EditCragData from "../../components/EditCragData.tsx";
import {fetchSectorInstance} from "../../api/vs.ts";

export default function EditSectorInstanceRoute() {
    const {cragId} = useParams<{cragId: string}>()
    const {sectorId} = useParams<{sectorId: string}>()

    return <EditCragData
        cragId={cragId}
        apiPath={`/sector_instance/${sectorId}`}
        fetchF={() => fetchSectorInstance(cragId!, sectorId!)}
    />
}