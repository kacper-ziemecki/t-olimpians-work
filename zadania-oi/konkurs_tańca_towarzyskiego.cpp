// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Osoby zazdrosne tworza drzewa klonow: ojcem y jest osoba x, ktorej zazdrosci. Korzenie to osoby wybredne (i osoba 1).
// 2. Niech korzeniem drzewa osoby u jest z, ktore przyszlo do x. Wtedy u tanczy dokladnie z osobami z I(z):
//    x oraz klony x (i klony klonow) dolaczone do x po przyjsciu z - plus symetrycznie, gdy role sa odwrocone.
// 3. Wczytujemy wszystko z gory i numerujemy drzewa preorderem, dzieci od najmlodszego. Wtedy I(z) jest przedzialem
//    zaczynajacym sie w x.
// 4. Przyjscie y: dodaj 1 na przedziale I(korzen y) i zaznacz obecnosc y.
//    Odpowiedz dla v: wartosc w punkcie v + liczba obecnych w I(korzen v). Wystarcza dwa drzewa Fenwicka.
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

struct fen{
    vector<int> t;
    fen(int n):t(n+2){}
    void add(int i,int x){ for(i++;i<(int)t.size();i+=i&-i) t[i]+=x; }
    int sum(int i){                          // suma pozycji 0..i-1
        int r=0;
        for(;i;i-=i&-i) r+=t[i];
        return r;
    }
};

void solve(){
    int q;
    cin >> q;
    vector<char> op(q),typ={0,'R','W'};
    vector<int> arg(q),x={0,0,1};
    for(int i=0;i<q;i++){
        cin >> op[i] >> arg[i];
        if(op[i]!='?'){
            typ.pb(op[i]);
            x.pb(arg[i]);
        }
    }
    int n=(int)typ.size()-1;
    vector<int> sz(n+1,1),root(n+1),acc(n+1),tin(n+1),l(n+1),r(n+1);
    for(int v=n;v>0;v--)
        if(typ[v]=='Z') sz[x[v]]+=sz[v];
    int cur=0;
    for(int v=1;v<=n;v++){
        if(typ[v]=='Z'){                     // mlodsze dzieci maja mniejsze numery
            acc[x[v]]+=sz[v];
            tin[v]=tin[x[v]]+sz[x[v]]-acc[x[v]];
            root[v]=root[x[v]];
            continue;
        }
        root[v]=v;
        tin[v]=cur;
        cur+=sz[v];
        if(typ[v]=='W'){                     // x i jego pozniejsze klony
            l[v]=tin[x[v]];
            r[v]=tin[x[v]]+sz[x[v]]-acc[x[v]];
        }
    }
    fen here(n),deg(n);
    auto come=[&](int v){
        here.add(tin[v],1);
        deg.add(l[root[v]],1);
        deg.add(r[root[v]],-1);
    };
    come(1);
    come(2);
    int c=2;
    for(int i=0;i<q;i++){
        if(op[i]!='?'){
            come(++c);
            continue;
        }
        int v=arg[i],z=root[v];
        cout << deg.sum(tin[v]+1)+here.sum(r[z])-here.sum(l[z]) << '\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
