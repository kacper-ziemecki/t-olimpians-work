// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wystarcza dwie litery. Niech a-1 i b-1 to liczby roznych niepustych podciagow konczacych
//    sie na 'a' i na 'b'. Dopisanie 'a' zmienia (a,b) na (a+b,b), a dopisanie 'b' na (a,a+b).
// 2. Zaczynamy od (1,1), a liczba wszystkich podciagow to a+b-1. Potrzebujemy wiec wzglednie
//    pierwszych a+b = n+1, dla ktorych algorytm Euklidesa z odejmowaniem robi malo krokow.
// 3. Malo krokow jest, gdy a/b jest bliskie zlotemu podzialowi. Sprawdzamy kolejne wartosci obok
//    (n+1)/1.618 - wystarcza kilka prob, aby napis mial mniej niz 1000 znakow.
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

typedef long long ll;

// napis dla pary (a,b); pusty, gdy sie nie udalo
string make(ll a,ll b){
    string s;
    if(a<1 || b<1) return s;
    while(a!=b && s.size()<1000)
        if(a>b) a-=b, s+='a';
        else b-=a, s+='b';
    if(a!=1 || b!=1) return "";
    reverse(s.begin(),s.end());
    return s;
}

void solve(){
    int q;
    cin>>q;
    while(q--){
        ll n;
        cin>>n;
        ll c=(n+1)/1.6180339887498949;
        string s;
        for(int t=0;s.empty();t++){
            s=make(n+1-c-t,c+t);
            if(s.empty()) s=make(n+1-c+t,c-t);
        }
        cout<<s<<endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
