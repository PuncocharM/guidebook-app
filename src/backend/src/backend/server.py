import json
from contextlib import asynccontextmanager

from fastapi import FastAPI, status, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware

from config import Config, log


@asynccontextmanager
async def lifespan(_: FastAPI):
    yield


app = FastAPI(lifespan=lifespan, title="Guidebook app backend server")
app.frontend('/database/', directory=Config.DATABASE_PATH)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust this in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.patch("/api/crag/{crag_id}")
def save_crag(crag_id: str, data: dict):
    json_path = Config.DATABASE_PATH / "crags" / f"{crag_id}.json"
    if not json_path.exists():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Crag with id {crag_id} not found")

    with open(json_path, "w") as f:
        json.dump(data, f)


@app.patch("/api/crag/{crag_id}/approach")
def save_approach(crag_id: str, data: dict):
    json_path = Config.DATABASE_PATH / "approaches" / f"{crag_id}.json"
    if not json_path.exists():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Approach with id {crag_id} not found")

    with open(json_path, "w") as f:
        json.dump(data, f)


@app.patch("/api/crag/{crag_id}/sectors")
def save_sectors(crag_id: str, data: dict):
    json_path = Config.DATABASE_PATH / "sectors" / f"{crag_id}.json"
    if not json_path.exists():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Sectors with id {crag_id} not found")

    with open(json_path, "w") as f:
        json.dump(data, f)


@app.patch("/api/crag/{crag_id}/sector_instance/{sector_id}")
def save_sector_instance(crag_id: str, sector_id: str, data: dict):
    json_path = Config.DATABASE_PATH / "sector_instance" / f"{crag_id}_{sector_id}.json"
    if not json_path.exists():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Sector instance with id {sector_id} not found")

    with open(json_path, "w") as f:
        json.dump(data, f)


@app.patch("/api/crag/{crag_id}/root_crag")
async def save_sector_instance(crag_id: str, request: Request):
    data = await request.json()

    if len(data) != 1:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You have to submit an array with one"
                                                                            " element")

    root_data_path = Config.DATABASE_PATH / "root_data.json"
    root_data_bought_path = Config.DATABASE_PATH / "root_data_bought.json"
    if not root_data_path.exists() or not root_data_bought_path.exists():
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Root crags not found")

    with open(root_data_path, "r") as f:
        root_data = json.load(f)

    for i, crag in enumerate(root_data):
        crag_id_i = crag["url"].split("/")[-2]
        if crag_id_i == crag_id:
            root_data[i] = data[0]
            break
    else:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Crags with id {crag_id} not found")

    with open(root_data_path, "w") as f:
        json.dump(root_data, f)

    root_data_bought = [x for x in root_data if x["bought"]]

    with open(root_data_bought_path, "w") as f:
        json.dump(root_data_bought, f)
