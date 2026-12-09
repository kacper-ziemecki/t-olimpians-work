// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Czekolada (czekolada) - IX OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Smaczności są dodatnie, więc sumy prefiksowe P są ściśle rosnące. Cięcie pionowe przed
       kolumną j dzieli kolumny [a, b) na równe części <=> P[a] + P[b] = 2 P[j] (P po kolumnach
       dla ustalonego zakresu wierszy). Dla danych a, b pasuje co najwyżej jedno j.
    2. Ustalamy zakres wierszy (sumy kolumn liczymy przyrostowo) i dla każdego j znajdujemy
       wszystkie pary a < j < b z P[a] + P[b] = 2 P[j] dwoma wskaźnikami - O(m) na j.
    3. Tak samo cięcia poziome (zakres kolumn, wskaźniki po wierszach). Tabliczkę z oboma rodzajami
       cięć liczymy raz: zaznaczamy tabliczki z cięciem pionowym w bitsecie (ok. 25 mln bitów)
       i przy poziomych liczymy tylko niezaznaczone.
    Złożoność: O(n^2 m^2 + m^2 n^2) = O(n^2 m^2).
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
    int n, m;
    cin >> n >> m;
    vector<vector<long long>> a(n, vector<long long>(m));
    for(auto &w : a) for(auto &x : w) cin >> x;
    long long PC = m * (m + 1) / 2;
    auto ridx = [&](int r1, int r2){ return (long long)r1 * n - r1 * (r1 - 1) / 2 + (r2 - r1); }; // numer pary wierszy
    auto cidx = [&](int c1, int c2){ return (long long)c1 * m - c1 * (c1 - 1) / 2 + (c2 - c1); }; // numer pary kolumn
    vector<bool> pion(n * (n + 1) / 2 * PC, false); // tabliczki z cięciem pionowym
    long long wynik = 0;
    // cięcia pionowe: ustalony zakres wierszy [r1, r2]
    for(int r1 = 0; r1 < n; r1++){
        vector<long long> kol(m, 0);
        for(int r2 = r1; r2 < n; r2++){
            vector<long long> P(m + 1, 0);
            for(int c = 0; c < m; c++){ kol[c] += a[r2][c]; P[c + 1] = P[c] + kol[c]; }
            for(int j = 1; j < m; j++){ // cięcie przed kolumną j
                int x = j - 1, y = j + 1;
                while(x >= 0 && y <= m){
                    long long s = P[x] + P[y];
                    if(s == 2 * P[j]){ pion[ridx(r1, r2) * PC + cidx(x, y - 1)] = true; wynik++; x--; y++; }
                    else if(s < 2 * P[j]) y++;
                    else x--;
                }
            }
        }
    }
    // cięcia poziome: ustalony zakres kolumn [c1, c2]
    for(int c1 = 0; c1 < m; c1++){
        vector<long long> wier(n, 0);
        for(int c2 = c1; c2 < m; c2++){
            vector<long long> P(n + 1, 0);
            for(int r = 0; r < n; r++){ wier[r] += a[r][c2]; P[r + 1] = P[r] + wier[r]; }
            for(int j = 1; j < n; j++){ // cięcie przed wierszem j
                int x = j - 1, y = j + 1;
                while(x >= 0 && y <= n){
                    long long s = P[x] + P[y];
                    if(s == 2 * P[j]){ if(!pion[ridx(x, y - 1) * PC + cidx(c1, c2)]) wynik++; x--; y++; }
                    else if(s < 2 * P[j]) y++;
                    else x--;
                }
            }
        }
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
