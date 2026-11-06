"""
load_data.py

Pulls Kaggle medical insurence dataset the cleans/loads it into local postgres database on Docker for Metabase to read from. 
"""

import pandas as pd
import sqlalchemy as db
import kagglehub
from kagglehub import KaggleDatasetAdapter

DATASET = "mirichoi0218/insurance"
FILE_NAME = "insurance.csv"
TABLE_NAME = "insurance"
DB_URL = "postgresql://analyst:mysecretpassword@localhost:5432/warehouse"


def extract() -> pd.DataFrame:
    return kagglehub.dataset_load(KaggleDatasetAdapter.PANDAS, DATASET, FILE_NAME)


def clean_data(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()                       
    df = df.drop_duplicates()
    df["charges"] = df["charges"].round(2)
    df["bmi"] = df["bmi"].round(1)
    df = df.reset_index(drop=True)
    df.insert(0, "patient_id", df.index + 1)
    return df


def validate(df: pd.DataFrame) -> None:
    assert len(df) > 0, "DataFrame is empty"
    assert df["charges"].notna().all(), "Null values in charges"
    assert df["age"].between(0, 120).all(), "Age out of range"


def load(df: pd.DataFrame) -> None:
    engine = db.create_engine(DB_URL)
    df.to_sql(TABLE_NAME, engine, if_exists="replace", index=False)


if __name__ == "__main__":
    df = clean_data(extract())
    validate(df)
    load(df)
    print(df.head(5))
    print(f"Loaded {len(df)} rows into {TABLE_NAME}")