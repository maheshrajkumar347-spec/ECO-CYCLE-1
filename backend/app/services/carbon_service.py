from typing import Dict, Any

# Carbon Emission Avoidance Factors (kg CO2e prevented per 1 kg of material recycled vs virgin production)
# Sources: Central Pollution Control Board (CPCB) India & EPA WARM Model
CARBON_EMISSION_FACTORS = {
    "PAPER": 1.300,       # 1 kg recycled paper saves 1.30 kg CO2e + 0.017 trees
    "PLASTIC": 1.800,     # 1 kg recycled PET/HDPE saves 1.80 kg CO2e + 1.5 litres of crude oil
    "METAL": 4.200,       # 1 kg recycled aluminium/steel saves 4.20 kg CO2e + 95% energy
    "GLASS": 0.500,       # 1 kg recycled cullet saves 0.50 kg CO2e
    "EWASTE": 6.500,      # 1 kg e-waste saves 6.50 kg CO2e + prevents toxic soil leachate
    "TEXTILE": 1.100,     # 1 kg textile saves 1.10 kg CO2e + 2000L water
    "ORGANIC": 0.400      # 1 kg composted organic waste saves 0.40 kg CO2e methane
}

# 1 mature urban tree absorbs approx 20 kg CO2 per year
TREE_OFFSET_RATIO = 20.0 

# Eco Points Reward Formula: 10 points per 1 kg of scrap + Tier bonus multipliers
POINTS_PER_KG = 10

def calculate_environmental_impact(weight_kg: float, category_code: str) -> Dict[str, Any]:
    code = category_code.upper()
    factor = CARBON_EMISSION_FACTORS.get(code, 1.0)
    co2_saved = round(weight_kg * factor, 2)
    trees_equivalent = round(co2_saved / TREE_OFFSET_RATIO, 2)
    eco_points = int(round(weight_kg * POINTS_PER_KG))
    water_saved_litres = round(weight_kg * (25.0 if code == "PAPER" else 12.0), 1)
    
    return {
        "weight_kg": weight_kg,
        "category_code": code,
        "co2_saved_kg": co2_saved,
        "trees_equivalent": trees_equivalent,
        "eco_points": eco_points,
        "water_saved_litres": water_saved_litres
    }

def get_tier_for_points(total_points: int) -> str:
    if total_points >= 5000:
        return "Diamond"
    elif total_points >= 2500:
        return "Gold"
    elif total_points >= 1000:
        return "Silver"
    return "Bronze"
