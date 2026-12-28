// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Mozliwych przypisan jest 7! = 5040, a kazde wazenie ma 3 wyniki. Trzymamy zbior przypisan zgodnych z wynikami.
// 2. Wazen (kazdy odwaznik: lewa, stol, prawa) jest z dokladnoscia do symetrii 1093. Wybieramy to, po ktorym
//    najwieksza z trzech grup jest najmniejsza. Sprawdzone: taka strategia konczy po najwyzej 9 wazeniach.
// 3. Cale drzewo decyzji budujemy raz (na kazdym poziomie laczny rozmiar zbiorow to 5040), a potem tylko po nim schodzimy.
#include<bits/stdc++.h>
#include "waglib.h"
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

struct node{ int w,ch[3],perm; };            // wazenie, dzieci dla wynikow -1,0,1, rozwiazanie w lisciu
vector<node> t;
vector<vector<int>> p;                       // wszystkie przypisania
vector<array<int,7>> w;                      // wszystkie wazenia: -1 lewa, 0 stol, 1 prawa
vector<vector<char>> s;                      // s[i][j] = wynik wazenia j dla przypisania i, plus 1

int build(const vector<int> &a){
    int v=t.size();
    t.pb({-1,{-1,-1,-1},-1});
    if(a.size()==1){
        t[v].perm=a[0];
        return v;
    }
    vector<array<int,3>> c(w.size());
    for(int i:a)
        for(int j=0;j<(int)w.size();j++) c[j][(int)s[i][j]]++;
    int b=0;
    for(int j=1;j<(int)w.size();j++)
        if(*max_element(c[j].begin(),c[j].end())<*max_element(c[b].begin(),c[b].end())) b=j;
    t[v].w=b;
    vector<int> q[3];
    for(int i:a) q[(int)s[i][b]].pb(i);
    for(int k=0;k<3;k++)
        if(!q[k].empty()){
            int x=build(q[k]);
            t[v].ch[k]=x;
        }
    return v;
}

void solve(){
    vector<int> a={1,2,3,4,5,6,7};
    do p.pb(a);
    while(next_permutation(a.begin(),a.end()));
    for(int m=0;m<2187;m++){
        array<int,7> x;
        int r=m,f=0;                         // f = pierwszy niezerowy element
        for(int i=6;i>=0;i--) x[i]=r%3-1,r/=3;
        for(int i=6;i>=0;i--) if(x[i]) f=x[i];
        if(f==1) w.pb(x);
    }
    s.assign(p.size(),vector<char>(w.size()));
    for(int i=0;i<(int)p.size();i++)
        for(int j=0;j<(int)w.size();j++){
            int d=0;
            for(int k=0;k<7;k++) d+=w[j][k]*p[i][k];
            s[i][j]=(d>0)-(d<0)+1;
        }
    vector<int> id(p.size());
    iota(id.begin(),id.end(),0);
    build(id);
    int q=liczba_testow();
    while(q--){
        int v=0;
        while(t[v].perm<0){
            for(int i=0;i<7;i++){
                int x=w[t[v].w][i];
                if(x<0) poloz_lewo(i+1);
                else if(x>0) poloz_prawo(i+1);
                else odloz(i+1);
            }
            v=t[v].ch[wazenie()+1];
        }
        odpowiedz(p[t[v].perm]);
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
