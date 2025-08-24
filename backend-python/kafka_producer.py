from kafka import KafkaProducer
from bson import json_util
import os
import time

KAFKA_BROKER = os.getenv("KAFKA_BROKER", "kafka:9092")

def get_producer():
    """Create KafkaProducer with retries."""
    retries = 5
    for attempt in range(retries):
        try:
            producer = KafkaProducer(
                bootstrap_servers=[KAFKA_BROKER],
                value_serializer=lambda v: json_util.dumps(v).encode('utf-8'),
                retries=5,  # Built-in retries for send operations
                retry_backoff_ms=500
            )
            return producer
        except Exception as e:
            print(f"Kafka connection attempt {attempt + 1}/{retries} failed: {str(e)}")
            if attempt < retries - 1:
                time.sleep(2)  # Wait before retry
    raise Exception("Failed to connect to Kafka after retries")

def send_to_kafka(topic: str, payload: dict):
    producer = get_producer()  # Lazy init here
    try:
        producer.send(topic=topic, value=payload)
        producer.flush()
    except Exception as e:
        print(f"Kafka Error: {str(e)}")
    finally:
        producer.close()  # Close after use to free resources