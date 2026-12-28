// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Liczy sie tylko parzystosc. Dlugosc L jest niemozliwa tylko wtedy, gdy wszystkie fragmenty
//    dlugosci L pierwszego sznura maja jedna parzystosc, a drugiego druga.
// 2. Sprawdzamy L od min(n,m) w dol i dla kazdego sznura pamietamy wspolna parzystosc p
//    fragmentow dlugosci L (albo ze sa rozne - wtedy odpowiedzia jest L).
// 3. Przejscie z L do L-1: fragment krotszy to dluzszy bez ostatniego elementu, a ostatni
//    fragment to dluzszy bez pierwszego. Parzystosc jest wiec wspolna tylko wtedy, gdy wszystkie
//    elementy od pozycji L-1 do konca oraz element n-L maja te sama parzystosc c; nowe p = p xor c.
// 4. Wystarczy znac poczatek koncowego bloku rownych parzystosci. Czas O(n+m).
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

struct Cord{
    vector<char> a;
    int p,start; // p: wspolna parzystosc lub 2, start: poczatek koncowego bloku

    void read(int n){
        a.resize(n);
        for(auto &x:a) x=rd()&1;
        start=n-1;
        while(start && a[start-1]==a[n-1]) start--;
    }
    void init(int l){ // zwykle sprawdzenie wszystkich fragmentow dlugosci l
        p=0;
        for(int i=0;i<l;i++) p^=a[i];
        int cur=p;
        for(size_t i=l;i<a.size() && p<2;i++){
            cur^=a[i]^a[i-l];
            if(cur!=p) p=2;
        }
    }
    void shorter(int l){ // z dlugosci l na l-1
        int c=a.back();
        p=start<l && a[a.size()-l]==c ? p^c : 2;
    }
};

void solve(){
    Cord a,b;
    for(int q=rd();q;q--){
        int n=rd(),m=rd(),l=min(n,m);
        a.read(n);
        b.read(m);
        a.init(l);
        b.init(l);
        while(a.p<2 && b.p<2 && a.p!=b.p){
            a.shorter(l);
            b.shorter(l);
            l--;
        }
        cout<<l<<endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
