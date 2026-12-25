// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. dp po hotelach: najlepszy plan konczacy sie noclegiem w hotelu i to plan do jakiegos wczesniejszego
//    hotelu odleglego o najwyzej 800 km plus koszt noclegu w i.
// 2. Porownujemy pary: najtansza podroz to najmniejsze (koszt, liczba noclegow), najszybsza to najmniejsze
//    (liczba noclegow, koszt). Ten sam algorytm uruchamiamy dla obu kolejnosci.
// 3. Poczatek i koniec trasy traktujemy jak hotele za darmo. Dla h <= 1000 wystarczy O(h^2).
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

int h;
vector<int> pos, cena;

void plan(bool najtansza){
    vector<pair<int,int>> dp(h + 2, {INT_MAX, 0});
    vector<int> skad(h + 2);
    dp[0] = {0, 0};
    for(int i = 1; i <= h + 1; i++)
        for(int j = i - 1; j >= 0 && pos[i] - pos[j] <= 800; j--){
            if(dp[j].first == INT_MAX) continue;
            auto k = dp[j];
            if(i <= h){                         // dochodzi jeden nocleg
                k.first += najtansza ? cena[i] : 1;
                k.second += najtansza ? 1 : cena[i];
            }
            if(k < dp[i]){
                dp[i] = k;
                skad[i] = j;
            }
        }

    vector<int> t;
    for(int i = skad[h + 1]; i; i = skad[i]) t.pb(pos[i]);
    reverse(t.begin(), t.end());
    for(size_t i = 0; i < t.size(); i++) cout << (i ? " " : "") << t[i];
    cout << endl;
}

void solve(){
    int d;
    cin >> d >> h;
    pos.resize(h + 2);
    cena.resize(h + 2);
    for(int i = 1; i <= h; i++) cin >> pos[i] >> cena[i];
    pos[h + 1] = d;
    plan(true);
    plan(false);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
