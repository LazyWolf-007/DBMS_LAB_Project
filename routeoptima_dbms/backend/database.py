import logging
from contextlib import contextmanager
from typing import Any, Dict, Iterable, Optional, Tuple

import psycopg2
from psycopg2.extras import RealDictCursor
from psycopg2.pool import ThreadedConnectionPool

from .config import Config


logger = logging.getLogger(__name__)


class Database:
    """Connection-pooled PostgreSQL access with helper methods.

    Uses psycopg2 ThreadedConnectionPool and a context-managed cursor.
    Provides helpers for executing SQL, calling procedures and functions.
    """

    def __init__(self, minconn: int = 1, maxconn: int = 10) -> None:
        self.pool = ThreadedConnectionPool(
            minconn,
            maxconn,
            host=Config.DB_HOST,
            port=Config.DB_PORT,
            dbname=Config.DB_NAME,
            user=Config.DB_USER,
            password=Config.DB_PASSWORD,
        )

    @contextmanager
    def get_cursor(self):
        conn = None
        try:
            conn = self.pool.getconn()
            cur = conn.cursor(cursor_factory=RealDictCursor)
            yield conn, cur
            conn.commit()
        except Exception as exc:
            if conn is not None:
                conn.rollback()
            logger.exception("Database error: %s", exc)
            raise
        finally:
            if conn is not None:
                self.pool.putconn(conn)

    def execute_query(
        self,
        query: str,
        params: Optional[Tuple[Any, ...]] = None,
        fetch: bool = True,
    ):
        if Config.DEBUG_SQL:
            logger.debug("SQL: %s | params=%s", query, params)
        with self.get_cursor() as (_, cur):
            cur.execute(query, params)
            if fetch:
                return cur.fetchall()
            return None

    def execute_query_one(
        self,
        query: str,
        params: Optional[Tuple[Any, ...]] = None,
    ):
        if Config.DEBUG_SQL:
            logger.debug("SQL: %s | params=%s", query, params)
        with self.get_cursor() as (_, cur):
            cur.execute(query, params)
            return cur.fetchone()

    def call_procedure(self, proc_name: str, params: Optional[Iterable[Any]] = None) -> None:
        placeholders = ", ".join(["%s"] * (len(list(params)) if params else 0))
        sql = f"CALL {proc_name}({placeholders});" if placeholders else f"CALL {proc_name}();"
        if Config.DEBUG_SQL:
            logger.debug("PROC: %s | params=%s", sql, params)
        with self.get_cursor() as (_, cur):
            cur.execute(sql, tuple(params) if params else None)

    def call_function(self, func_name: str, params: Optional[Iterable[Any]] = None):
        placeholders = ", ".join(["%s"] * (len(list(params)) if params else 0))
        sql = f"SELECT {func_name}({placeholders}) AS result;" if placeholders else f"SELECT {func_name}() AS result;"
        if Config.DEBUG_SQL:
            logger.debug("FUNC: %s | params=%s", sql, params)
        with self.get_cursor() as (_, cur):
            cur.execute(sql, tuple(params) if params else None)
            row = cur.fetchone()
            return row["result"] if row is not None and "result" in row else None


db = Database()


