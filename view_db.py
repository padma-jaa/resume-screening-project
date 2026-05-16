import sqlite3
import pandas as pd

DB_PATH = "applications.db"

def view_data():
    try:
        conn = sqlite3.connect(DB_PATH)
        df = pd.read_sql_query("SELECT * FROM applications", conn)
        conn.close()
        
        if df.empty:
            print("\nThe database is currently empty.")
        else:
            print("\n--- Current Applications in Database ---")
            print(df.to_string(index=False))
    except Exception as e:
        print(f"Error reading database: {e}")

if __name__ == "__main__":
    view_data()
