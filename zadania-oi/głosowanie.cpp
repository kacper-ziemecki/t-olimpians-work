// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kazde poddrzewo ma nieparzysta liczbe lisci, bo kazdy kierownik ma nieparzyscie wielu podwladnych.
// 2. Kto pierwszy zagra w poddrzewie (i potem odpowiada w nim na kazdy ruch rywala), ten je wygrywa:
//    otwiera jedno dziecko, a gdy rywal otworzy inne nietkniete dziecko, sam otwiera kolejne nietkniete.
//    Na koncu ma wiekszosc dzieci.
// 3. Odpowiedz na ruch x: znajdz najwyzszego przodka c lisci x, ktory nie jest "nasz" (jego ojciec jest nasz).
//    a) c bylo nietkniete - staje sie rywala, a my otwieramy inne nietkniete dziecko ojca c,
//    b) c jest juz rywala - gramy w dowolny wolny lisc w c. Z parzystosci zawsze istnieje.
// 4. Wezel rywala zostaje nim do konca, wiec sciezke w gore mozna skompresowac. Razem O(n).
#include<bits/stdc++.h>
#include "glolib.h"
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

int n;
vector<int> par,st,ch,pc;                    // dzieci v: ch[st[v]..st[v+1]-1], pc = wskaznik na nietkniete
vector<int> own,top_,used;                   // own: 0 nietkniety, 1 nasz, 2 rywala
vector<int> cnt,beg,leaf,lp;                 // liscie poddrzewa v: leaf[beg[v]..beg[v]+cnt[v]-1]

// otwieramy nietkniete poddrzewo v i zwracamy lisc, w ktory gramy
int open_(int v){
    while(true){
        own[v]=1;
        if(st[v]==st[v+1]) break;
        v=ch[st[v]];
    }
    used[v]=1;
    return v;
}

int reply(int x){
    used[x]=1;
    vector<int> path;
    int c=x;
    while(!top_[c] && own[par[c]]!=1){
        path.pb(c);
        c=par[c];
    }
    if(top_[c]) c=top_[c];
    for(int v:path) top_[v]=c;
    if(own[c]==0){
        own[c]=2;
        top_[c]=c;
        int v=par[c];
        while(own[ch[pc[v]]]) pc[v]++;
        return open_(ch[pc[v]]);
    }
    while(used[leaf[lp[c]]]) lp[c]++;
    int y=leaf[lp[c]];
    used[y]=1;
    return y;
}

void solve(){
    n=daj_n();
    par.resize(n+1);
    st.resize(n+3);
    ch.resize(n);
    for(int i=2;i<=n;i++){
        par[i]=daj_przelozonego(i);
        st[par[i]+1]++;
    }
    for(int i=1;i<=n+2;i++) st[i]+=st[i-1];
    pc=st;
    for(int i=2;i<=n;i++) ch[pc[par[i]]++]=i;
    pc=st;
    own.resize(n+1);
    top_.resize(n+1);
    used.resize(n+1);
    cnt.resize(n+1);
    beg.resize(n+1);
    for(int i=n;i>0;i--){
        if(st[i]==st[i+1]) cnt[i]=1;
        cnt[par[i]]+=cnt[i];
    }
    leaf.resize(cnt[1]);
    for(int i=1;i<=n;i++){
        if(st[i]==st[i+1]) leaf[beg[i]]=i;
        int b=beg[i];
        for(int e=st[i];e<st[i+1];e++){
            beg[ch[e]]=b;
            b+=cnt[ch[e]];
        }
    }
    lp=beg;
    int left=cnt[1]-1;                       // ile lisci zostalo po naszym ruchu
    int x=ruch(open_(1));
    while(left>0){
        left-=2;
        x=ruch(reply(x));
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
