// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Podwajamy wspolrzedne: po kazdej sekundzie pilka jest na srodku boku pola. Stan to polozenie i kierunek; po "rozwinieciu"
//    odbic stan to (X' mod 4m, Y' mod 4n), gdzie X'=X lub -X w zaleznosci od kierunku. Bez klockow obie liczby rosna o 1.
// 2. Numer stanu t na trasie wyznaczamy z chinskiego twierdzenia o resztach: t=X'+m (mod 4m), t=Y' (mod 4n).
//    Trasa ma dlugosc 4mn i przechodzi przez kazdy stan z odpowiednia reszta X'+m-Y' mod 4.
// 3. Odbicie od klocka zmienia znak X' lub Y', a nowy stan tez lezy na tej samej trasie - to tylko skok w inne miejsce.
// 4. Dla kazdego klocka wstawiamy do zbioru numery stanow, w ktorych pilka w niego uderza (4 boki, po 2 kierunki).
//    Symulacja: znajdz nastepny numer w zbiorze, usun ten klocek, przeskocz. Razem O(k log k).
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

typedef long long ll;

struct S{ int x,y,a,b; bool vert; };  // punkt uderzenia, kierunek, czy bok jest pionowy

ll n,m,inv_;

// numer stanu na trasie (-1 - stan nie lezy na trasie)
ll num(ll x,ll y){
    y=(y+4*n)%(4*n);
    ll d=x+m-y;
    if(d%4) return -1;
    d=(d/4%m+m)%m;
    return y+4*n*(d*inv_%m);
}
void solve(){
    int k;
    cin>>m>>n>>k;
    while(n*inv_%m!=1%m) inv_++;
    map<ll,pair<int,S>> q;         // numer stanu -> klocek i opis uderzenia
    vector<vector<ll>> keys(k);
    for(int i=0;i<k;i++){
        int x,y;
        cin>>x>>y;
        for(int d:{1,-1}){
            for(S s:{S{2*x-2,2*y-1,1,d,true},S{2*x,2*y-1,-1,d,true},S{2*x-1,2*y-2,d,1,false},S{2*x-1,2*y,d,-1,false}}){
                ll t=num(s.a*s.x,s.b*s.y);
                if(t>=0) q[t]={i,s}, keys[i].pb(t);
            }
        }
    }
    ll p=0,res=0;
    while(!q.empty()){
        auto it=q.lower_bound(p);
        if(it==q.end()) it=q.begin(), res+=4*n*m;
        res+=it->first-p;
        auto [i,s]=it->second;
        for(ll t:keys[i]) q.erase(t);
        (s.vert ? s.a : s.b)*=-1;  // odbicie
        p=num(s.a*s.x,s.b*s.y);
    }
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
