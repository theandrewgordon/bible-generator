// These coordinates are small cartographic inset corrections, in the 600 × 380
// coordinate system of CapitalMap.jsx. They place the star visibly inside the
// supplied country silhouette. They do not purport to revise a city's real-world
// latitude/longitude, and should be revisited when source outlines are updated.
//
// Most coastal capitals lie on simplified or tiny islands: the original star
// fell just outside an aggressively simplified coastline. Vatican City's marker
// was detached entirely from its inset; position it inside its schematic outline.
export const capitalMarkerCorrections = Object.freeze({
 'country-bh':[329.4,46.0],        // Manama
 'country-cy':[354.4,94.5],        // Nicosia
 'country-il':[308.1,164.7],       // Jerusalem
 'country-lb':[247.3,191.6],       // Beirut
 'country-cv':[360.4,326.6],       // Praia
 'country-dj':[390.2,233.0],       // Djibouti
 'country-gm':[93.3,190.4],        // Banjul
 'country-gn':[174.5,211.6],       // Conakry
 'country-lr':[205.1,199.3],       // Monrovia
 'country-ly':[225.4,47.3],        // Tripoli
 'country-mc':[287.9,273.4],       // Monaco
 'country-pt':[363.6,146.9],       // Lisbon
 'country-va':[180.0,190.0],       // Vatican City — previously detached from inset
 'country-uy':[279.4,337.3],       // Montevideo
 'country-bs':[232.8,133.8],       // Nassau
 'country-bb':[213.2,289.3],       // Bridgetown
 'country-vc':[308.2,130.7],       // Kingstown
 'country-ki':[103.4,131.7],       // South Tarawa
 'country-mh':[413.3,267.2],       // Majuro
 'country-tv':[342.3,260.0],       // Funafuti
});
