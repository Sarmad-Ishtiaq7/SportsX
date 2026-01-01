// This is your local database. 
// The Admin 'Create Event' page will eventually add new objects to this list.

export const eventsData = [
  { 
    id: 1, 
    name: "Tape Ball Cricket", 
    type: "Team", 
    maxPlayers: 11, 
    venue: "Main Ground", 
    date: "2026-03-10", 
    status: "Open", 
    // This image link can be changed by the Admin
    image: "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800",
    description: "Annual inter-departmental cricket trophy at PUJC."
  },
  { 
    id: 2, 
    name: "Badminton Solo", 
    type: "Individual", 
    maxPlayers: 1, 
    venue: "Indoor Hall", 
    date: "2026-03-12", 
    status: "Open", 
    image: "https://images.unsplash.com/photo-1626224580175-340ad0e3a76b?w=800",
    description: "Single-player knockout tournament."
  }
];