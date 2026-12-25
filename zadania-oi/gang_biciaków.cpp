// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Ukorzeniamy drzewo w 1; krawedz utozsamiamy z jej dolnym wierzcholkiem. Pytanie to liczba roznych kolorow na sciezce do korzenia.
// 2. Zapytania dzielimy na bloki po B. Krawedzie zmieniane w bloku sa specjalne (najwyzej B), reszta jest w bloku stala.
// 3. Jedno przejscie DFS liczy dla kazdego pytanego miasta liczbe roznych kolorow krawedzi stalych na sciezce
//    oraz to, ktore z kolorow waznych dla bloku (najwyzej 2B) juz tam sa.
// 4. Odpowiadajac na pytanie przegladamy krawedzie specjalne na sciezce i doliczamy ich nowe kolory.
// 5. Koszt: z/B przejsc drzewa + z*B, wiec B rzedu pierwiastka z n.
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
    const int B=500;
    int n,m,z;
    cin >> n >> m >> z;
    vector<vector<array<int,3>>> g(n+1);
    for(int i=1;i<n;i++){
        int a,b,c;
        cin >> a >> b >> c;
        g[a].pb({b,c,i});
        g[b].pb({a,c,i});
    }
    // ciag Eulera na numerach preorder: +v wejscie, -v wyjscie
    vector<int> tin(n+1),out(n+1),col(n+1),edge(n),ev,it(n+1);
    int T=0;
    tin[1]=++T;
    vector<int> st={1};
    while(!st.empty()){
        int v=st.back();
        if(it[v]==(int)g[v].size()){
            out[tin[v]]=T;
            if(v!=1) ev.pb(-tin[v]);
            st.pop_back();
            continue;
        }
        auto [u,c,id]=g[v][it[v]++];
        if(tin[u]) continue;
        tin[u]=++T;
        col[T]=c, edge[id]=T;
        ev.pb(T);
        st.pb(u);
    }
    vector<int> cnt(m+1),kol(m+1,-1),node(n+1,-1);
    vector<char> spec(n+1);
    for(int done=0;done<z;done+=B){
        int k=min(B,z-done);
        vector<array<int,3>> q(k);           // {typ, wierzcholek, kolor albo numer pytanego miasta}
        vector<int> sp,kk,ask;
        auto addcol=[&](int c){ if(kol[c]<0) kol[c]=kk.size(), kk.pb(c); };
        for(auto &[t,v,c]:q){
            char ch;
            cin >> ch >> v;
            if(ch=='B'){
                t=1;
                cin >> c;
                v=edge[v];
                if(!spec[v]) spec[v]=1, sp.pb(v), addcol(col[v]);
                addcol(c);
            }else{
                t=0;
                v=tin[v];
                if(node[v]<0) node[v]=ask.size(), ask.pb(v);
                c=node[v];
            }
        }
        // stala czesc drzewa
        vector<int> base(ask.size());
        vector<vector<char>> has(ask.size(),vector<char>(kk.size()));
        int cur=0;
        for(int e:ev){
            if(e<0){
                if(!spec[-e] && --cnt[col[-e]]==0) cur--;
                continue;
            }
            if(!spec[e] && cnt[col[e]]++==0) cur++;
            if(node[e]>=0){
                int i=node[e];
                base[i]=cur;
                for(size_t j=0;j<kk.size();j++) has[i][j]=cnt[kk[j]]>0;
            }
        }
        // operacje bloku po kolei
        vector<int> seen(kk.size(),-1);
        for(int i=0;i<k;i++){
            auto [t,v,c]=q[i];
            if(t){ col[v]=c; continue; }
            int r=base[c];
            for(int s:sp) if(s<=v && v<=out[s]){
                int j=kol[col[s]];
                if(!has[c][j] && seen[j]!=i) seen[j]=i, r++;
            }
            cout << r << '\n';
        }
        for(int v:sp) spec[v]=0;
        for(int c:kk) kol[c]=-1;
        for(int v:ask) node[v]=-1;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
