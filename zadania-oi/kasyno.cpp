// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Bledna proba konczy wszystko, wiec zgadujemy tylko na pewno. Pytamy o iloczyny kolejnych liczb pierwszych (iloczyn <= 10^18), a dla znalezionych dzielnikow o najwyzsza potege p mieszczaca sie w 10^18 (to daje wykladnik).
// 2. Gdy znana czesc gladka to s, reszta x / s <= R = 10^18 / s nie ma juz malych dzielnikow. Jesli R jest mniejsze od nastepnej nietestowanej liczby pierwszej, to x = s.
// 3. Wygrywamy tylko dla x gladkich. Przerywamy (szturchniecie), gdy szansa na sukces, szacowana funkcja Dickmana rho(ln R / ln Pmax), podzielona przez pozostaly koszt jest za mala.
// 4. Symulacja: okolo 300-400 wygranych na 10^7 ruchow.
#include<bits/stdc++.h>
#include "kaslib.h"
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

const ll N = 1000000000000000000LL;
const int PMAX = 50000;
const double LAM = 5e-5;

double rho(double u){
    static const double A[][2] = {{1,1},{1.5,.5945},{2,.3069},{2.5,.1303},{3,.0486},{3.5,.0162},{4,.00491},{4.5,.00137},{5,3.5e-4},{5.5,8.3e-5},{6,1.96e-5},{7,8.7e-7},{8,3.2e-8},{10,2.8e-11},{20,1e-30}};
    if(u <= 1) return 1;
    for(int i = 0; i + 1 < 15; i++)
        if(u <= A[i + 1][0]){
            double t = (u - A[i][0]) / (A[i + 1][0] - A[i][0]);
            return exp(log(A[i][1]) * (1 - t) + log(A[i + 1][1]) * t);
        }
    return 0;
}

void solve(){
    // sito i paczki liczb pierwszych
    vector<char> comp(PMAX + 200, 0);
    vector<int> pr;
    for(int i = 2; i < PMAX + 200; i++){
        if(comp[i]) continue;
        pr.pb(i);
        for(ll j = (ll)i * i; j < PMAX + 200; j += i) comp[j] = 1;
    }
    vector<ll> prod;
    vector<vector<int>> grp;
    vector<ll> nxt; // pierwsza liczba pierwsza po paczce
    ll cur = 1;
    vector<int> g;
    for(int i = 0; pr[i] <= PMAX; i++){
        if(cur > N / pr[i]){ prod.pb(cur); grp.pb(g); nxt.pb(pr[i]); cur = 1; g.clear(); }
        cur *= pr[i]; g.pb(pr[i]);
    }
    int last = upper_bound(pr.begin(),pr.end(), g.back()) - pr.begin();
    prod.pb(cur); grp.pb(g); nxt.pb(pr[last]);
    int L = prod.size();
    double lP = log((double)PMAX);
    while(true){ // gra konczy sie po wyczerpaniu limitu ruchow
        ll s = 1;
        bool won = false;
        for(int i = 0; i < L; i++){
            ll d = Pytaj(prod[i]);
            if(d > 1)
                for(int p : grp[i]) if(d % p == 0){
                    ll e = p;
                    while(e <= N / p) e *= p;
                    s *= Pytaj(e); // p^wykladnik
                }
            ll R = N / s;
            if(R < nxt[i]){ Odpowiedz(s); won = true; break; }
            if(rho(log((double)R) / lP) / (L - i) < LAM) break;
        }
        if(!won) Szturchnij();
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
