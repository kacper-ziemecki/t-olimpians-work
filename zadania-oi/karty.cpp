// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dla fragmentu kart wystarczy wiedziec: jesli pierwsza karta pokazuje dana strone, to jaka jest najmniejsza
//    mozliwa wartosc na koncu (albo ze sie nie da).
// 2. Dwa sasiednie fragmenty laczymy zachlannie: prawy zaczynamy najmniejsza strona nie mniejsza niz koniec lewego.
// 3. Drzewo przedzialowe trzyma to dla kazdego wezla. Zamiana dwoch kart to dwie aktualizacje po O(log n).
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

// szybkie wczytywanie liczb calkowitych
int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

const int N=1<<18,INF=1e9;
int c[N][2],res[2*N][2],fst[2*N];  // strony kart (mniejsza, wieksza), najmniejszy koniec, pierwsza karta wezla

void pull(int v){
    int r=2*v+1,f=fst[r];
    for(int o=0;o<2;o++){
        int x=res[2*v][o];
        res[v][o]=c[f][0]>=x ? res[r][0] : c[f][1]>=x ? res[r][1] : INF;
    }
}
void setLeaf(int i){ res[i+N][0]=c[i][0], res[i+N][1]=c[i][1]; }

void solve(){
    int n=rd();
    for(int i=0;i<N;i++){
        // nadmiarowe karty z duza wartoscia nic nie zmieniaja
        c[i][0]=i<n ? rd() : 20000000;
        c[i][1]=i<n ? rd() : 20000000;
        if(c[i][0]>c[i][1]) swap(c[i][0],c[i][1]);
        setLeaf(i);
        fst[i+N]=i;
    }
    for(int v=N-1;v;v--) fst[v]=fst[2*v], pull(v);
    int m=rd();
    while(m--){
        int a=rd()-1,b=rd()-1;
        swap(c[a],c[b]);
        for(int x:{a,b}){
            setLeaf(x);
            for(int v=(x+N)/2;v;v/=2) pull(v);
        }
        cout<<(min(res[1][0],res[1][1])<INF ? "TAK\n" : "NIE\n");
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
