-- Seed checklist items

-- Opening up checklist
INSERT INTO checklists (type, items) VALUES ('check_in', '[
  {"id": "ci-1", "title": "Turn on the stopcock", "description": "Located under the kitchen sink. Turn the valve counter-clockwise to open."},
  {"id": "ci-2", "title": "Switch on immersion heater", "description": "Found in the utility cupboard. Flip the switch to the ON position."},
  {"id": "ci-3", "title": "Check all taps run clear", "description": "Run each tap (kitchen, bathroom, utility) for 30 seconds until water runs clear."},
  {"id": "ci-4", "title": "Turn on heating", "description": "Switch on the oil boiler and set the thermostat to your preferred temperature."},
  {"id": "ci-5", "title": "Air the house", "description": "Open windows in each room briefly to let fresh air circulate."},
  {"id": "ci-6", "title": "Check fridge and freezer", "description": "Switch on the fridge/freezer. Check for any items left behind."},
  {"id": "ci-7", "title": "Visual check for leaks or damage", "description": "Walk through each room and check ceilings, walls, and floors for any signs of water damage or leaks."}
]');

-- Closing down checklist
INSERT INTO checklists (type, items) VALUES ('check_out', '[
  {"id": "co-1", "title": "Turn off immersion heater", "description": "Go to the utility cupboard and switch the immersion heater OFF."},
  {"id": "co-2", "title": "Turn off heating", "description": "Switch off the oil boiler and turn the thermostat down."},
  {"id": "co-3", "title": "Turn off stopcock", "description": "Under the kitchen sink, turn the valve clockwise to close."},
  {"id": "co-4", "title": "Run taps to drain residual water", "description": "Open all taps briefly to drain any remaining water from the pipes."},
  {"id": "co-5", "title": "Empty fridge and take out bins", "description": "Remove all perishables from the fridge. Take bins to the collection point."},
  {"id": "co-6", "title": "Close and lock all windows", "description": "Check every room and ensure all windows are closed and latched."},
  {"id": "co-7", "title": "Lock front door and back door", "description": "Ensure both the front and back doors are locked securely."},
  {"id": "co-8", "title": "Check stove/fireplace is fully out", "description": "If the stove or fireplace was used, ensure it is completely extinguished and the damper is closed."}
]');

-- Seed rooms
INSERT INTO rooms (name, description, display_order) VALUES
  ('Living Room', 'Main living area with fireplace', 1),
  ('Kitchen', 'Kitchen and dining area', 2),
  ('Bedroom 1', 'Main bedroom', 3),
  ('Bedroom 2', 'Second bedroom', 4),
  ('Bathroom', 'Main bathroom', 5),
  ('Utility / Boiler Area', 'Utility room with boiler and immersion heater', 6),
  ('Exterior Front', 'Front of the house and garden', 7),
  ('Exterior Back', 'Back garden and shed area', 8);
