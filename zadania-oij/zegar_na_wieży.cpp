// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zegar na wieży (zegar) - X OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Wskazówka minutowa obraca się z prędkością 6 st./min, godzinowa 0.5 st./min, więc minutowa
       dogania godzinową z prędkością względną 11/2 st./min.
    2. Zgodnie z przykładami na starcie godzinowa wskazuje pełną godzinę (30 * (G mod 12) stopni),
       a minutowa 6 M stopni. Do nadrobienia jest D = (30 g - 6 M) mod 360 stopni.
    3. Czas t = D / (11/2) = ((60 g - 12 M) mod 720) / 11 minut. Wypisujemy część całkowitą
       i resztę r/11 (11 jest pierwsze, więc ułamek jest nieskracalny).
    Złożoność: O(1).
*/
#include<bits/stdc++.h>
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

void solve(){
    int G, M;
    cin >> G >> M;
    int licznik = ((60 * (G % 12) - 12 * M) % 720 + 720) % 720; // czas = licznik / 11 minut
    cout << licznik / 11;
    if(licznik % 11) cout << ' ' << licznik % 11 << "/11";
    cout << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
