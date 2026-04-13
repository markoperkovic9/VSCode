from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import math
import re

app = FastAPI(title="Modern Calculator")

class CalcRequest(BaseModel):
    expression: str

class CalcResponse(BaseModel):
    expression: str
    result: float
    error: str = None

def safe_eval(expression: str) -> float:
    """Safely evaluate a mathematical expression"""
    # Remove whitespace
    expression = expression.strip()
    
    # Validate input - only allow numbers, operators, and math functions
    allowed_chars = set('0123456789+-*/.()% ')
    if not all(c in allowed_chars for c in expression):
        raise ValueError("Invalid characters in expression")
    
    # Prevent code injection
    if any(keyword in expression for keyword in ['__', 'import', 'eval', 'exec']):
        raise ValueError("Invalid expression")
    
    # Replace common math functions
    expression = expression.replace('sqrt', 'math.sqrt')
    expression = expression.replace('sin', 'math.sin')
    expression = expression.replace('cos', 'math.cos')
    expression = expression.replace('tan', 'math.tan')
    expression = expression.replace('pi', 'math.pi')
    
    try:
        result = eval(expression, {"__builtins__": {}, "math": math}, {})
        return float(result)
    except Exception as e:
        raise ValueError(f"Invalid expression: {str(e)}")

@app.post("/api/calc")
async def calculate(request: CalcRequest):
    """
    Calculate the result of a mathematical expression
    
    Example: {"expression": "2+2*3"}
    Returns: {"expression": "2+2*3", "result": 8.0, "error": null}
    """
    try:
        result = safe_eval(request.expression)
        return CalcResponse(expression=request.expression, result=result)
    except ValueError as e:
        return CalcResponse(expression=request.expression, result=None, error=str(e))
    except ZeroDivisionError:
        return CalcResponse(expression=request.expression, result=None, error="Division by zero")
    except Exception as e:
        return CalcResponse(expression=request.expression, result=None, error=f"Error: {str(e)}")

# Mount static files
app.mount("/", StaticFiles(directory="static", html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)