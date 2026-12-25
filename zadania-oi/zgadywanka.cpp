// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Gdy w grze z n liczbami pierwsza liczba x dostaje miejsce i, to dalej mamy dwie niezalezne gry: i-1 liczb mniejszych od x i n-i wiekszych.
// 2. Szansa, ze dokladnie i-1 liczb bedzie mniejszych, to C(n-1, i-1) * x^(i-1) * (1-x)^(n-i). Bierzemy i, dla ktorego ta szansa razy P(i-1) * P(n-i) jest najwieksza.
// 3. P(n) = szansa wygranej z n liczbami to calka z tego maksimum po x od 0 do 1. Liczymy ja numerycznie na poczatku.
// 4. P(9) to okolo 0.0334, co daje srednio 107 punktow przy potrzebnych 100.
// 5. W trakcie gry liczba x trafia miedzy dwie sasiednie juz ustawione liczby. Skalujemy ja do przedzialu (0, 1) i gramy na wolnych miejscach miedzy nimi.
// 6. To zadanie z biblioteka: zamiast main piszemy trzy funkcje.
#include<bits/stdc++.h>
#include "zga.h"
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

double P[10], wsp[10][10]; // wsp[n][i] = C(n-1, i) * P(i) * P(n-1-i)
double ust[11];            // liczby na miejscach 1..9, -1 gdy wolne

void inicjalizuj(){
    P[0] = 1;
    for(int n = 1; n < 10; n++){
        double c = 1;
        for(int i = 0; i < n; i++){
            wsp[n][i] = c * P[i] * P[n - 1 - i];
            c = c * (n - 1 - i) / (i + 1);
        }
        const int K = 5000;
        for(int k = 0; k < K; k++){
            double x = (k + 0.5) / K, naj = 0;
            for(int i = 0; i < n; i++) naj = max(naj, wsp[n][i] * pow(x, i) * pow(1 - x, n - 1 - i));
            P[n] += naj / K;
        }
    }
}

void nowa_rozgrywka(){
    for(double &x : ust) x = -1;
    ust[0] = 0;
    ust[10] = 1;
}

int kolejna_liczba(double x){
    // sasiednie ustawione liczby
    int l = 0, p = 10;
    for(int i = 1; i < 10; i++) if(ust[i] >= 0){
        if(ust[i] < x) l = i;
        else{
            p = i;
            break;
        }
    }
    int n = p - l - 1, gdzie = 0;
    if(n == 0) return 1; // brak miejsca, gra przegrana
    // wspolny czynnik (1-x)^(n-1) pomijamy, zostaje iloraz^i
    double iloraz = (x - ust[l]) / (ust[p] - x), pot = 1, naj = -1;
    for(int i = 0; i < n; i++, pot *= iloraz)
        if(wsp[n][i] * pot > naj) naj = wsp[n][i] * pot, gdzie = i;
    ust[l + 1 + gdzie] = x;
    return l + 1 + gdzie;
}
