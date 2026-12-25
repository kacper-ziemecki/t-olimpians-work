// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dluzszy prefiks zeznan to wiecej warunkow, wiec k szukamy binarnie.
// 2. Dla prefiksu: zeznania z tej samej chwili musza podawac te sama liczbe osob v. Kto zeznawal, ten byl w biurze
//    od pierwszego do ostatniego swojego zeznania.
// 3. Idziemy po chwilach z zeznaniami i trzymamy obecnych w trzech grupach:
//    F - musza byc, E - juz po swoim ostatnim zeznaniu, U - nieustaleni (przyszly swiadek albo ktos bez zeznan).
// 4. Gdy zaczyna swiadek, utozsamiamy go z kims z U, a jesli U jest puste, to dopiero przychodzi.
// 5. Za duzo osob: najpierw wychodza E, potem U (kazdy z nich zuzywa jedna osobe bez zeznan). Nie da sie - sprzecznosc.
// 6. Za malo osob: dokladamy do U, byle U nie przekroczylo liczby osob bez zeznan i przyszlych swiadkow.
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

const int N=100005;
int n,m,t[N],who[N],num[N],v[N],fst[N],lst[N],in[N],out[N];

bool check(int k){
    fill(v,v+m+1,0), fill(in,in+m+1,0), fill(out,out+m+1,0);
    fill(fst,fst+n+1,0), fill(lst,lst+n+1,0);
    for(int i=0;i<k;i++){
        int& x=v[t[i]];
        if(x && x!=num[i]+1) return false;
        x=num[i]+1;
        int j=who[i];
        if(!fst[j] || fst[j]>t[i]) fst[j]=t[i];
        lst[j]=max(lst[j],t[i]);
    }
    int blank=0,later=0;  // osoby bez zeznan i swiadkowie, ktorzy jeszcze nie zaczeli
    for(int j=1;j<=n;j++){
        if(fst[j]) in[fst[j]]++, out[lst[j]]++, later++;
        else blank++;
    }
    int f=0,e=0,u=0;
    for(int i=1;i<=m;i++) if(v[i]){
        later-=in[i], f+=in[i], u-=min(u,in[i]);
        int over=f+e+u-v[i];
        if(over>0){
            int a=min(e,over);
            e-=a, over-=a;
            if(over>min(u,blank)) return false;
            u-=over, blank-=over;
        }
        else{
            u-=over;
            if(u>blank+later) return false;
        }
        f-=out[i], e+=out[i];
    }
    return true;
}

void solve(){
    int z=rd();
    while(z--){
        n=rd(), m=rd();
        for(int i=0;i<m;i++) t[i]=rd(), who[i]=rd(), num[i]=rd();
        int lo=1,hi=m;
        while(lo<hi){
            int mid=(lo+hi+1)/2;
            if(check(mid)) lo=mid;
            else hi=mid-1;
        }
        cout<<lo<<'\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
