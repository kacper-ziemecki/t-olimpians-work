// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech T to laczne przesuniecie. Odpowiedz zalezy tylko od T mod n, a wartosci rosna wzdluz
//    cyklu. Porzadek cykliczny liczb T mod n musi wiec byc taki sam jak porzadek wartosci.
// 2. Trzymamy liste wszystkich mozliwych n i po kazdym pytaniu zostawiamy zgodne: nowa wartosc
//    musi lezec miedzy swoimi sasiadami w porzadku wartosci, a powtorzona wartosc oznacza, ze n
//    dzieli roznice przesuniec.
// 3. Pytamy o losowe, duze przesuniecia. Dla blednego n porzadek jest praktycznie losowy, wiec
//    kandydaci znikaja bardzo szybko - wystarcza kilkanascie pytan.
#include<bits/stdc++.h>
#include "cyklib.hpp"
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

void solve(){
    mt19937 rng(2137);
    vector<int> c(500000); // kandydaci na n
    iota(c.begin(),c.end(),1);
    map<ll,int> seen;      // wartosc -> laczne przesuniecie
    int t=0;
    for(int q=0;q<100 && c.size()>1;q++){
        int x=rng()%20000000;
        t+=x;
        ll v=circular_shift(x);
        auto it=seen.lower_bound(v);
        vector<int> ok;
        if(it!=seen.end() && it->first==v){
            for(int n:c) if((t-it->second)%n==0) ok.pb(n);
        }
        else if(seen.size()==1){
            for(int n:c) if((t-seen.begin()->second)%n) ok.pb(n);
        }
        else if(!seen.empty()){
            // sasiedzi w cyklicznym porzadku wartosci
            int b=it==seen.end() ? seen.begin()->second : it->second;
            int a=it==seen.begin() ? seen.rbegin()->second : prev(it)->second;
            for(int n:c){
                int d=(t-a)%n,e=((b-a)%n+n)%n;
                if(0<d && d<e) ok.pb(n);
            }
        }
        else ok=c;
        c=ok;
        seen[v]=t;
    }
    give_answer(c[0]);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
