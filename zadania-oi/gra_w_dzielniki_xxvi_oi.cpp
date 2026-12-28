// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech E[x] to oczekiwana liczba losowan potrzebna, aby z x dojsc do n, przy najlepszej grze.
//    Liczbe y przyjmujemy tylko wtedy, gdy jest dzielnikiem x, x+y<=n oraz E[x+y] < E[x].
// 2. Jesli przyjmujemy zbior Y, to E[x] = (k + suma E[x+y] po y z Y) / |Y|. Najlepszy zbior to
//    poczatek listy wartosci E[x+y] posortowanej rosnaco: dobieramy, dopoki kolejna wartosc
//    jest mniejsza od biezacej sredniej.
// 3. Wartosci E liczymy od x=n w dol. Wszystkich par (x, dzielnik <= k) jest O(n log k).
#include<bits/stdc++.h>
#include "gralib.hpp"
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
    int n=dajN(),k=dajK();
    vector<double> e(n+1);
    vector<vector<int>> d(n+1); // dzielniki <= k, ktore nie przekrocza n
    for(int y=1;y<=k;y++)
        for(int x=0;x+y<=n;x+=y) d[x].pb(y);
    vector<double> v;
    for(int x=n-1;x>=0;x--){
        v.clear();
        for(int y:d[x]) v.pb(e[x+y]);
        sort(v.begin(),v.end());
        double s=k;
        int c=0;
        while(c<(int)v.size() && (!c || v[c]<s/c)) s+=v[c++];
        e[x]=s/c;
    }
    for(int game=0;game<100;game++){
        int x=0;
        while(x<n){
            int y=nastepna();
            if(x%y==0 && x+y<=n && e[x+y]<e[x]) zwieksz(), x+=y;
        }
        koniec();
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
