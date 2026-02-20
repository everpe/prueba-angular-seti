🧬 MutantScan — Detector de ADN Mutante

Descripción
Aplicación Angular que detecta si un ser humano es mutante basándose en su secuencia de ADN.
Un individuo es mutante si se encuentran más de una secuencia de 4 letras iguales en dirección horizontal, vertical u oblicua.

Algoritmo
typescriptisMutant(dna: string[]): boolean
Complejidad: O(n²) — recorre la matriz una sola vez evaluando todas las direcciones.
Direcciones analizadas:

↔ Horizontal: cada fila
↕ Vertical: cada columna
↘ Diagonal principal (↖→↘)
↙ Diagonal inversa (↗→↙)

Ejemplo

typescriptconst dna = ["ATGCGA","CAGTGC","TTATGT","AGAAGG","CCCCTA","TCACTG"];
isMutant(dna); // true ✓ (secuencia horizontal CCCC + diagonal TGGT)
Instalación
bashgit clone https://github.com/everpe/prueba-angular-seti


Ejecución:

npm install
ng serve