// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Informacje przekazujemy przez przyrosty stawek: przyrost g koduje ciag bitow 0^(g-1)1. Koszt to dokladnie 1 jednostka stawki na bit, a wszystkie stawki musza zostac ponizej W.
// 2. Dla kazdego i oboje polowia przedzial [0,m) tak dlugo, az ich bity sie roznia (srednio 2 poziomy). Wtedy wiadomo, ktora liczba jest mniejsza, i jej wlasciciel zna min dokladnie. Koszt to okolo 4n bitow, czyli ~4100 jednostek przy W >= ~4500 (k = 7000).
// 3. Kazdy poziom to strumien bitow wszystkich aktywnych indeksow. Gracz, ktory skonczyl swoj strumien, podbija o 1 (ruch pusty). Oboje symuluja ten sam automat, wiec wiedza, czym jest kazdy ruch.
// 4. Na koniec Algosia wysyla A mod M, gdzie A to suma jej minimow. Bajtek zna przedzialy tych liczb, wiec odtwarza A, liczy W = floor((A+B)/k) i konczy licytacje.
#include<bits/stdc++.h>
#include "liclib.h"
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

typedef long long ll;

int me, cur;
void sendGap(int g){ cur += g; Licytuj(cur, false); }
int recvGap(){ auto r = RuchPartnera(); int g = r.first - cur; cur = r.first; return g; }

// jeden przebieg strumieni: moj i partnera (dlugosci Lme, Lpa), zaczyna gracz 'turn'
// zwraca bity partnera; ruch pusty gdy nadawca juz skonczyl
vector<int> exchange(const vector<int> &mine, int Lpa, int &turn){
    int Lme = mine.size(), mp = 0, pp = 0;
    vector<int> pa(Lpa, 0);
    while(mp < Lme || pp < Lpa){
        if(turn == me){
            if(mp >= Lme) sendGap(1);
            else {
                int j = mp;
                while(j < Lme && !mine[j]) j++;
                if(j < Lme){ sendGap(j - mp + 1); mp = j + 1; }
                else { sendGap(Lme - mp + 1); mp = Lme; }
            }
        } else {
            int g = recvGap();
            if(pp < Lpa){
                int z = g - 1;
                if(pp + z < Lpa){ pa[pp + z] = 1; pp += z + 1; }
                else pp = Lpa;
            }
        }
        turn ^= 1;
    }
    return pa;
}

void game(){
    vector<int> v = DajCiag();
    int n = v.size(), m = DajM(), k = DajK();
    for(int &x : v) x--;
    cur = 0;
    int turn = 0;
    vector<int> lo(n, 0), hi(n, m), act;
    vector<char> inA(n, 0); // inA: min nalezy do Algosi; ALo/AHi: przedzial jej liczby
    vector<int> ALo(n), AHi(n);
    for(int i = 0; i < n; i++){
        if(m > 1) act.pb(i);
        else { inA[i] = 1; ALo[i] = 0; AHi[i] = 1; }
    }
    while(!act.empty()){
        int L = act.size();
        vector<int> mid(L), mine(L);
        for(int t = 0; t < L; t++){
            int i = act[t];
            mid[t] = lo[i] + (hi[i] - lo[i]) / 2;
            mine[t] = v[i] >= mid[t];
        }
        vector<int> pa = exchange(mine, L, turn);
        vector<int> nact;
        for(int t = 0; t < L; t++){
            int i = act[t];
            int x = me == 0 ? mine[t] : pa[t], y = me == 0 ? pa[t] : mine[t];
            if(x == y){
                if(x) lo[i] = mid[t]; else hi[i] = mid[t];
                if(hi[i] - lo[i] == 1){ inA[i] = 1; ALo[i] = lo[i]; AHi[i] = hi[i]; }
                else nact.pb(i);
            } else if(x < y){ inA[i] = 1; ALo[i] = lo[i]; AHi[i] = mid[t]; }
        }
        act = nact;
    }
    // reszta: Algosia wysyla A mod M (M = potega 2 > 16 odchylen oszacowania)
    double var = 0;
    ll est2 = 0, sumMine = 0;
    for(int i = 0; i < n; i++){
        if(inA[i]){
            double w = AHi[i] - ALo[i];
            var += w * w / 12;
            est2 += (ll)ALo[i] + AHi[i] + 1; // 2 * (srodek + 1)
        }
        if((me == 0) == (bool)inA[i]) sumMine += v[i] + 1;
    }
    int nb = 1;
    while((double)(1LL << nb) < 16 * sqrt(var) + 2) nb++;
    ll M = 1LL << nb;
    vector<int> bits;
    if(me == 0) for(int q = 0; q < nb; q++) bits.pb((sumMine % M) >> q & 1);
    vector<int> got = exchange(bits, me == 0 ? 0 : nb, turn);
    if(turn == 0){ // Algosia oddaje ruch, by konczyl Bajtek
        if(me == 0) sendGap(1); else recvGap();
        turn = 1;
    }
    if(me == 1){
        ll r = 0;
        for(int q = 0; q < nb; q++) r |= (ll)got[q] << q;
        ll e = est2 / 2, d = ((r - e) % M + M) % M;
        if(d >= M / 2) d -= M;
        ll W = (e + d + sumMine) / k;
        Licytuj((int)max<ll>(W, cur + 1), true);
    } else RuchPartnera();
}

void solve(){
    me = KimJestem();
    int t = IleGier();
    while(t--) game();
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
