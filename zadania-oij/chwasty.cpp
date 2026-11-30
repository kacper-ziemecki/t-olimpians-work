// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Chwasty (chw) - XX OIJ, I etap, zadanie próbne

    Obserwacje:
    1. Pole razem ze swoimi sąsiadami (bokiem lub narożnikiem) to kwadrat 3x3 o środku
       w tym polu. Przy brzegu ogrodu po prostu pomijamy pola spoza planszy.
    2. Wystarczy jeden licznik "bilans": +1 za każdy kwiat, -1 za każdy chwast w tym kwadracie.
       bilans > 0 -> pole piękne ('*'), bilans < 0 -> zarośnięte ('#'), bilans = 0 -> '.'.
    3. N, M <= 200, więc liczymy wprost dla każdego pola: ok. 9 * 200 * 200 = 360 000 operacji,
       czyli O(N * M) - mieści się w limicie z ogromnym zapasem (sumy prefiksowe są zbędne).
    4. Odpowiedź zapisujemy do osobnej tablicy, żeby nie zmieniać planszy, z której jeszcze liczymy.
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
    vector<string> ogrod(n);
    for(auto &wiersz : ogrod) cin >> wiersz;

    vector<string> wynik(n, string(m, '.')); // osobna tablica na odpowiedź (obs. 4)
    for(int i = 0; i < n; i++){
        for(int j = 0; j < m; j++){
            int bilans = 0; // (liczba kwiatów) - (liczba chwastów) w kwadracie 3x3 wokół (i, j)
            for(int x = max(0, i - 1); x <= min(n - 1, i + 1); x++){
                for(int y = max(0, j - 1); y <= min(m - 1, j + 1); y++){
                    if(ogrod[x][y] == '*') bilans++;      // kwiat
                    else if(ogrod[x][y] == '#') bilans--; // chwast
                }
            }
            if(bilans > 0) wynik[i][j] = '*';      // więcej kwiatów -> piękne
            else if(bilans < 0) wynik[i][j] = '#'; // więcej chwastów -> zarośnięte
            // remis -> zostaje '.'
        }
    }

    for(auto &wiersz : wynik) cout << wiersz << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
