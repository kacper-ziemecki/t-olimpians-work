// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech D to odleglosc stacji 1 i n. Jesli na sciezce miedzy nimi lezy jakas stacja i, to
//    D = min(d[i]+l[i]). Jesli zadna, to kazda stacja wisi przy 1 albo n i D = |d[i]-l[i]|.
//    Wystarczy wiec sprawdzic dwie wartosci D.
// 2. Dla ustalonego D stacje z d+l=D leza na sciezce w odleglosci d od stacji 1 (musza byc
//    w roznych miejscach).
// 3. Pozostale odgaleziaja sie w miejscu p = (d-l+D)/2. Musi to byc liczba calkowita z [0,D],
//    w tym miejscu musi stac stacja, a wtedy laczymy je bezposrednio tunelem dlugosci d-p.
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

int n;
vector<int> d,l;

// czy istnieje plan z odlegloscia D; jesli tak, to go wypisuje
bool check(int D){
    if(D<1) return false;
    vector<int> at(D+1); // stacja na sciezce w danej odleglosci od 1
    at[0]=1;
    at[D]=n;
    for(int i=2;i<n;i++){
        if(d[i]+l[i]<D) return false;
        if(d[i]+l[i]==D){
            if(at[d[i]]) return false;
            at[d[i]]=i;
        }
    }
    for(int i=2;i<n;i++)
        if(d[i]+l[i]>D){
            int p=d[i]-l[i]+D;
            if(p<0 || p>2*D || p%2 || !at[p/2]) return false;
        }
    cout<<"TAK"<<endl;
    for(int i=1,last=0;i<=D;i++)
        if(at[i]) cout<<at[last]<<' '<<at[i]<<' '<<i-last<<endl, last=i;
    for(int i=2;i<n;i++)
        if(d[i]+l[i]>D){
            int p=(d[i]-l[i]+D)/2;
            cout<<at[p]<<' '<<i<<' '<<d[i]-p<<endl;
        }
    return true;
}

void solve(){
    n=rd();
    d.resize(n+1);
    l.resize(n+1);
    for(int i=2;i<n;i++) d[i]=rd();
    for(int i=2;i<n;i++) l[i]=rd();
    if(n<3){ check(1); return; }
    int D=INT_MAX;
    for(int i=2;i<n;i++) D=min(D,d[i]+l[i]);
    if(!check(D) && !check(abs(d[2]-l[2]))) cout<<"NIE"<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
